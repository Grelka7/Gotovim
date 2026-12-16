import SwiftUI
import WebKit
import Speech
import AVFoundation

@main
struct GotovimApp: App {
    var body: some Scene {
        WindowGroup {
            RecipesView()
                .ignoresSafeArea(.container)
        }
    }
}

private struct RecipesView: UIViewRepresentable {
    func makeCoordinator() -> VoiceInput { VoiceInput() }

    func makeUIView(context: Context) -> WKWebView {
        let configuration = WKWebViewConfiguration()
        configuration.userContentController.add(context.coordinator, name: "dictation")
        configuration.userContentController.addScriptMessageHandler(YandexConnection(), contentWorld: .page, name: "yandex")
        let browser = WKWebView(frame: .zero, configuration: configuration)
        browser.navigationDelegate = context.coordinator
        browser.scrollView.contentInsetAdjustmentBehavior = .never
        browser.underPageBackgroundColor = .systemBackground
        context.coordinator.loadCatalog(in: browser)
        return browser
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {}

    static func dismantleUIView(_ browser: WKWebView, coordinator: VoiceInput) {
        coordinator.stop()
        browser.navigationDelegate = nil
        browser.configuration.userContentController.removeScriptMessageHandler(forName: "dictation")
        browser.configuration.userContentController.removeScriptMessageHandler(forName: "yandex", contentWorld: .page)
    }
}

@MainActor
final class VoiceInput: NSObject, WKScriptMessageHandler, WKNavigationDelegate {
    func loadCatalog(in webView: WKWebView) {
        guard let page = Bundle.main.url(forResource: "index", withExtension: "html", subdirectory: "Web") else {
            webView.loadHTMLString("<meta name='viewport' content='width=device-width'><p>В сборке нет каталога. Установите полную сборку приложения.</p>", baseURL: nil)
            return
        }
        webView.loadFileURL(page, allowingReadAccessTo: page.deletingLastPathComponent())
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        stop()
        loadCatalog(in: webView)
    }

    private let recognizer = SFSpeechRecognizer(locale: Locale(identifier: "ru-RU"))
    private let engine = AVAudioEngine()
    private weak var browser: WKWebView?
    private var request: SFSpeechAudioBufferRecognitionRequest?
    private var task: SFSpeechRecognitionTask?
    private var timeout: Task<Void, Never>?
    private var sessionID = UUID()
    private var hasTap = false
    private var ownsAudio = false
    private var transcript = ""

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, message.webView?.url?.isFileURL == true else { return }
        browser = message.webView
        if message.body as? String == "stop" {
            finish()
            return
        }
        stop()
        transcript = ""
        let token = sessionID
        SFSpeechRecognizer.requestAuthorization { status in
            Task { @MainActor [weak self] in
                guard let self, self.sessionID == token else { return }
                guard status == .authorized else { return self.finish("Разрешите распознавание речи в настройках iOS") }
                let granted = await AVAudioApplication.requestRecordPermission()
                guard self.sessionID == token else { return }
                guard granted else { return self.finish("Разрешите доступ к микрофону в настройках iOS") }
                do { try self.start(token) }
                catch { self.finish("Микрофон недоступен. Попробуйте ещё раз") }
            }
        }
    }

    private func start(_ token: UUID) throws {
        guard let recognizer, recognizer.isAvailable else {
            return finish("Распознавание недоступно. Проверьте подключение")
        }
        let audio = AVAudioSession.sharedInstance()
        try audio.setCategory(.record, mode: .measurement)
        try audio.setActive(true)
        ownsAudio = true
        let bufferRequest = SFSpeechAudioBufferRecognitionRequest()
        bufferRequest.requiresOnDeviceRecognition = recognizer.supportsOnDeviceRecognition
        bufferRequest.shouldReportPartialResults = true
        request = bufferRequest
        let input = engine.inputNode
        let format = input.outputFormat(forBus: 0)
        guard format.channelCount > 0, format.sampleRate > 0 else { return finish("Микрофон занят") }
        input.installTap(onBus: 0, bufferSize: 1024, format: format) { buffer, _ in
            bufferRequest.append(buffer)
        }
        hasTap = true
        engine.prepare()
        try engine.start()
        task = recognizer.recognitionTask(with: bufferRequest) { [weak self] result, error in
            let text = result?.bestTranscription.formattedString
            let finished = result?.isFinal == true || error != nil
            Task { @MainActor in
                guard let self, token == self.sessionID else { return }
                if let text { self.transcript = text }
                if finished { self.finish() }
                else { self.send(final: false, error: "") }
            }
        }
        timeout = Task { [weak self] in
            try? await Task.sleep(for: .seconds(12))
            guard !Task.isCancelled, self?.sessionID == token else { return }
            self?.finish()
        }
    }

    func stop() {
        sessionID = UUID()
        timeout?.cancel()
        if hasTap {
            engine.stop()
            engine.inputNode.removeTap(onBus: 0)
            hasTap = false
        }
        request?.endAudio()
        task?.cancel()
        request = nil
        task = nil
        if ownsAudio {
            try? AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation)
            ownsAudio = false
        }
    }

    private func finish(_ error: String = "") {
        stop()
        send(final: true, error: error)
    }

    private func send(final: Bool, error: String) {
        browser?.callAsyncJavaScript("window.voiceResult(text, final, error)",
            arguments: ["text": transcript, "final": final, "error": error],
            in: nil, in: .page, completionHandler: nil)
    }
}
