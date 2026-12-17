import Foundation
import Security
import WebKit
import UIKit

private final class NoRedirect: NSObject, URLSessionTaskDelegate {
    func urlSession(_ session: URLSession, task: URLSessionTask,
                    willPerformHTTPRedirection response: HTTPURLResponse,
                    newRequest request: URLRequest,
                    completionHandler: @escaping @Sendable (URLRequest?) -> Void) {
        completionHandler(nil)
    }
}

@MainActor
final class YandexConnection: NSObject, WKScriptMessageHandlerWithReply {
    private let network: URLSession = {
        let config = URLSessionConfiguration.ephemeral
        config.waitsForConnectivity = true
        config.timeoutIntervalForResource = 140
        return URLSession(configuration: config, delegate: NoRedirect(), delegateQueue: nil)
    }()
    private let query: [String: Any] = [
        kSecClass as String: kSecClassGenericPassword,
        kSecAttrService as String: (Bundle.main.bundleIdentifier ?? "gotovim") + ".yandex",
        kSecAttrAccount as String: "personal"
    ]

    private struct Credentials: Codable {
        let folder: String
        let key: String
    }

    private func read() -> Credentials? {
        var search = query
        search[kSecReturnData as String] = true
        var item: CFTypeRef?
        guard SecItemCopyMatching(search as CFDictionary, &item) == errSecSuccess,
              let data = item as? Data else { return nil }
        return try? JSONDecoder().decode(Credentials.self, from: data)
    }

    private func save(_ credentials: Credentials) -> Bool {
        guard let data = try? JSONEncoder().encode(credentials) else { return false }
        let fields: [String: Any] = [
            kSecValueData as String: data,
            kSecAttrAccessible as String: kSecAttrAccessibleWhenUnlockedThisDeviceOnly
        ]
        let result = SecItemUpdate(query as CFDictionary, fields as CFDictionary)
        if result == errSecItemNotFound {
            let item = query.merging(fields) { _, value in value }
            return SecItemAdd(item as CFDictionary, nil) == errSecSuccess
        }
        return result == errSecSuccess
    }

    func userContentController(_ userContentController: WKUserContentController,
                               didReceive message: WKScriptMessage,
                               replyHandler: @escaping @MainActor @Sendable (Any?, String?) -> Void) {
        guard message.frameInfo.isMainFrame,
              let page = Bundle.main.url(forResource: "index", withExtension: "html", subdirectory: "Web"),
              message.webView?.url?.standardizedFileURL == page.standardizedFileURL,
              let args = message.body as? [String: String] else {
            replyHandler(nil, "origin")
            return
        }
        switch args["action"] {
        case "studio":
            guard let folder = args["folder"],
                  folder.range(of: "^[a-z0-9]{20}$", options: .regularExpression) != nil,
                  let url = URL(string: "https://aistudio.yandex.ru/platform/folders/" + folder) else {
                replyHandler(false, nil)
                return
            }
            UIApplication.shared.open(url)
            replyHandler(true, nil)
        case "balance":
            guard let account = args["account"], let token = args["token"],
                  account.range(of: "^[a-z0-9]{1,50}$", options: .regularExpression) != nil,
                  (20...4096).contains(token.utf8.count),
                  token.utf8.allSatisfy({ (33...126).contains($0) }),
                  let url = URL(string: "https://billing.api.cloud.yandex.net/billing/v1/billingAccounts/" + account) else {
                replyHandler(["status": 400], nil)
                return
            }
            var request = URLRequest(url: url, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 15)
            request.setValue("Bearer " + token, forHTTPHeaderField: "Authorization")
            Task {
                do {
                    let (data, response) = try await network.data(for: request)
                    let status = (response as? HTTPURLResponse)?.statusCode ?? 0
                    let result = try? JSONSerialization.jsonObject(with: data) as? [String: Any]
                    replyHandler(["status": status, "balance": result?["balance"] as? String ?? "",
                                  "currency": result?["currency"] as? String ?? ""] as [String: Any], nil)
                } catch {
                    replyHandler(["status": 0], nil)
                }
            }
        case "status":
            replyHandler(read()?.folder ?? "", nil)
        case "save":
            guard let folder = args["folder"], let key = args["key"],
                  folder.range(of: "^[a-z0-9]{20}$", options: .regularExpression) != nil,
                  (24...512).contains(key.utf8.count),
                  key.utf8.allSatisfy({ (33...126).contains($0) }) else {
                replyHandler(false, nil)
                return
            }
            replyHandler(save(Credentials(folder: folder, key: key)), nil)
        case "delete":
            let status = SecItemDelete(query as CFDictionary)
            replyHandler(status == errSecSuccess || status == errSecItemNotFound, nil)
        case "generate", "picture":
            let picture = args["action"] == "picture"
            let endpoint = picture ? "https://ai.api.cloud.yandex.net/v1/images/generations" : "https://ai.api.cloud.yandex.net/v1/chat/completions"
            guard let credentials = read(), let body = args["body"]?.data(using: .utf8),
                  body.count < 250_000,
                  let object = (try? JSONSerialization.jsonObject(with: body)) as? [String: Any],
                  object["model"] as? String == (picture ? "art://" + credentials.folder + "/aliceai-image-art-3.0" : "gpt://" + credentials.folder + "/yandexgpt-5.1"),
                  let url = URL(string: endpoint) else {
                replyHandler(["status": 401], nil)
                return
            }
            if picture {
                guard let prompt = object["prompt"] as? String, (1...500).contains(prompt.count),
                      object["size"] as? String == "1024x1024", object.count == 3 else {
                    replyHandler(["status": 400], nil)
                    return
                }
            }
            var request = URLRequest(url: url, timeoutInterval: 140)
            request.httpMethod = "POST"
            request.setValue("application/json", forHTTPHeaderField: "Content-Type")
            request.setValue("Api-Key " + credentials.key, forHTTPHeaderField: "Authorization")
            request.setValue(credentials.folder, forHTTPHeaderField: "OpenAI-Project")
            request.setValue("false", forHTTPHeaderField: "x-data-logging-enabled")
            request.httpBody = body
            Task {
                do {
                    let (data, response) = try await network.data(for: request)
                    let status = (response as? HTTPURLResponse)?.statusCode ?? 0
                    let content = status == 200 ? String(data: data, encoding: .utf8) ?? "" : ""
                    replyHandler(["status": status, "content": content] as [String: Any], nil)
                } catch let error as URLError {
                    let reason: String
                    switch error.code {
                    case .notConnectedToInternet, .dataNotAllowed: reason = "offline"
                    case .timedOut: reason = "timeout"
                    case .cannotFindHost, .dnsLookupFailed: reason = "dns"
                    case .secureConnectionFailed, .serverCertificateUntrusted,
                         .serverCertificateHasBadDate, .serverCertificateHasUnknownRoot,
                         .serverCertificateNotYetValid: reason = "tls"
                    default: reason = "network"
                    }
                    replyHandler(["status": 0, "error": reason] as [String: Any], nil)
                } catch {
                    replyHandler(["status": 0], nil)
                }
            }
        default:
            replyHandler(nil, "action")
        }
    }
}
