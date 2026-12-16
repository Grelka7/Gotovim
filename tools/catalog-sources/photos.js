// Rows correspond to the individual frames in each local ImageGen sheet.
// A dash marks an unused frame. A recipe has exactly one assigned frame.
const photoBook = Object.create(null);
for (const [sheet,layout] of Object.entries({
  buck00: `
    buck-chicken-pepper buck-chicken-zucchini buck-chicken-tomato buck-chicken-pumpkin buck-chicken-cauli buck-chicken-broccoli
    buck-beef-pepper buck-beef-zucchini - buck-beef-pumpkin buck-beef-cauli buck-beef-broccoli
    buck-salmon-pepper buck-salmon-zucchini buck-salmon-tomato buck-salmon-pumpkin buck-salmon-cauli buck-salmon-broccoli
    buck-shrimp-pepper buck-shrimp-zucchini buck-shrimp-tomato buck-shrimp-pumpkin buck-shrimp-cauli buck-shrimp-broccoli
    buck-beans-pepper buck-beans-zucchini buck-beans-tomato buck-beans-pumpkin buck-beans-cauli buck-beans-broccoli
    buck-chickpea-pepper buck-chickpea-zucchini buck-chickpea-tomato buck-chickpea-pumpkin buck-chickpea-cauli buck-chickpea-broccoli
  `,
  buck01: `
    - buck-chicken-mushroom buck-chicken-peas buck-chicken-onion buck-chicken-spinach buck-chicken-asparagus
    buck-beef-carrot buck-beef-mushroom buck-beef-peas buck-beef-onion buck-beef-spinach buck-beef-asparagus
    buck-salmon-carrot buck-salmon-mushroom buck-salmon-peas buck-salmon-onion - buck-salmon-asparagus
    buck-shrimp-carrot buck-shrimp-mushroom buck-shrimp-peas buck-shrimp-onion buck-shrimp-spinach buck-shrimp-asparagus
    buck-beans-carrot buck-beans-mushroom buck-beans-peas buck-beans-onion buck-beans-spinach buck-beans-asparagus
    buck-chickpea-carrot buck-chickpea-mushroom buck-chickpea-peas buck-chickpea-onion buck-chickpea-spinach buck-chickpea-asparagus
  `,
  buck10: `
    buck-turkey-pepper buck-turkey-zucchini buck-turkey-tomato buck-turkey-pumpkin buck-turkey-cauli buck-turkey-broccoli
    buck-pork-pepper buck-pork-zucchini buck-pork-tomato buck-pork-pumpkin buck-pork-cauli buck-pork-broccoli
    buck-tofu-pepper buck-tofu-zucchini buck-tofu-tomato buck-tofu-pumpkin buck-tofu-cauli -
    buck-trout-pepper buck-trout-zucchini buck-trout-tomato buck-trout-pumpkin buck-trout-cauli buck-trout-broccoli
    buck-cod-pepper buck-cod-zucchini buck-cod-tomato buck-cod-pumpkin buck-cod-cauli buck-cod-broccoli
    buck-tilapia-pepper buck-tilapia-zucchini buck-tilapia-tomato buck-tilapia-pumpkin buck-tilapia-cauli buck-tilapia-broccoli
  `,
  buck11: `
    buck-turkey-carrot buck-turkey-mushroom buck-turkey-peas buck-turkey-onion buck-turkey-spinach buck-turkey-asparagus
    buck-pork-carrot buck-pork-mushroom buck-pork-peas buck-pork-onion buck-pork-spinach buck-pork-asparagus
    buck-tofu-carrot buck-tofu-mushroom buck-tofu-peas buck-tofu-onion buck-tofu-spinach buck-tofu-asparagus
    buck-trout-carrot buck-trout-mushroom buck-trout-peas buck-trout-onion buck-trout-spinach buck-trout-asparagus
    buck-cod-carrot buck-cod-mushroom buck-cod-peas buck-cod-onion buck-cod-spinach buck-cod-asparagus
    buck-tilapia-carrot buck-tilapia-mushroom buck-tilapia-peas buck-tilapia-onion buck-tilapia-spinach buck-tilapia-asparagus
  `,
  rice00: `
    rice-chicken-pepper rice-chicken-zucchini rice-chicken-tomato rice-chicken-pumpkin rice-chicken-cauli -
    rice-beef-pepper rice-beef-zucchini rice-beef-tomato rice-beef-pumpkin rice-beef-cauli rice-beef-broccoli
    rice-salmon-pepper rice-salmon-zucchini rice-salmon-tomato rice-salmon-pumpkin rice-salmon-cauli rice-salmon-broccoli
    rice-shrimp-pepper rice-shrimp-zucchini rice-shrimp-tomato rice-shrimp-pumpkin rice-shrimp-cauli rice-shrimp-broccoli
    rice-beans-pepper rice-beans-zucchini rice-beans-tomato rice-beans-pumpkin rice-beans-cauli rice-beans-broccoli
    rice-chickpea-pepper rice-chickpea-zucchini rice-chickpea-tomato rice-chickpea-pumpkin rice-chickpea-cauli rice-chickpea-broccoli
  `,
  rice01: `
    rice-chicken-carrot rice-chicken-mushroom rice-chicken-peas rice-chicken-onion rice-chicken-spinach rice-chicken-asparagus
    rice-beef-carrot rice-beef-mushroom rice-beef-peas rice-beef-onion rice-beef-spinach rice-beef-asparagus
    rice-salmon-carrot rice-salmon-mushroom rice-salmon-peas rice-salmon-onion rice-salmon-spinach rice-salmon-asparagus
    rice-shrimp-carrot rice-shrimp-mushroom - rice-shrimp-onion rice-shrimp-spinach rice-shrimp-asparagus
    rice-beans-carrot rice-beans-mushroom rice-beans-peas rice-beans-onion rice-beans-spinach rice-beans-asparagus
    rice-chickpea-carrot rice-chickpea-mushroom rice-chickpea-peas rice-chickpea-onion rice-chickpea-spinach rice-chickpea-asparagus
  `,
  rice10: `
    rice-turkey-pepper rice-turkey-zucchini rice-turkey-tomato rice-turkey-pumpkin rice-turkey-cauli rice-turkey-broccoli
    rice-pork-pepper rice-pork-zucchini rice-pork-tomato rice-pork-pumpkin rice-pork-cauli rice-pork-broccoli
    rice-tofu-pepper rice-tofu-zucchini rice-tofu-tomato rice-tofu-pumpkin rice-tofu-cauli rice-tofu-broccoli
    rice-trout-pepper rice-trout-zucchini rice-trout-tomato rice-trout-pumpkin rice-trout-cauli rice-trout-broccoli
    rice-cod-pepper rice-cod-zucchini rice-cod-tomato rice-cod-pumpkin rice-cod-cauli rice-cod-broccoli
    rice-tilapia-pepper rice-tilapia-zucchini rice-tilapia-tomato rice-tilapia-pumpkin rice-tilapia-cauli rice-tilapia-broccoli
  `,
  rice11: `
    rice-turkey-carrot rice-turkey-mushroom rice-turkey-peas rice-turkey-onion rice-turkey-spinach rice-turkey-asparagus
    rice-pork-carrot rice-pork-mushroom rice-pork-peas rice-pork-onion rice-pork-spinach rice-pork-asparagus
    rice-tofu-carrot rice-tofu-mushroom rice-tofu-peas rice-tofu-onion rice-tofu-spinach rice-tofu-asparagus
    rice-trout-carrot rice-trout-mushroom rice-trout-peas rice-trout-onion rice-trout-spinach rice-trout-asparagus
    rice-cod-carrot rice-cod-mushroom rice-cod-peas rice-cod-onion rice-cod-spinach rice-cod-asparagus
    rice-tilapia-carrot rice-tilapia-mushroom rice-tilapia-peas rice-tilapia-onion rice-tilapia-spinach rice-tilapia-asparagus
  `,
  pasta00: `
    pasta-chicken-pepper pasta-chicken-zucchini - pasta-chicken-pumpkin pasta-chicken-cauli pasta-chicken-broccoli
    pasta-beef-pepper pasta-beef-zucchini - pasta-beef-pumpkin pasta-beef-cauli pasta-beef-broccoli
    pasta-salmon-pepper pasta-salmon-zucchini pasta-salmon-tomato pasta-salmon-pumpkin pasta-salmon-cauli pasta-salmon-broccoli
    pasta-shrimp-pepper pasta-shrimp-zucchini - pasta-shrimp-pumpkin pasta-shrimp-cauli pasta-shrimp-broccoli
    pasta-beans-pepper pasta-beans-zucchini pasta-beans-tomato pasta-beans-pumpkin pasta-beans-cauli pasta-beans-broccoli
    pasta-chickpea-pepper pasta-chickpea-zucchini pasta-chickpea-tomato pasta-chickpea-pumpkin pasta-chickpea-cauli pasta-chickpea-broccoli
  `,
  pasta01: `
    pasta-chicken-carrot pasta-chicken-mushroom pasta-chicken-peas pasta-chicken-onion pasta-chicken-spinach pasta-chicken-asparagus
    pasta-beef-carrot pasta-beef-mushroom pasta-beef-peas pasta-beef-onion pasta-beef-spinach pasta-beef-asparagus
    pasta-salmon-carrot pasta-salmon-mushroom pasta-salmon-peas pasta-salmon-onion - pasta-salmon-asparagus
    pasta-shrimp-carrot pasta-shrimp-mushroom pasta-shrimp-peas pasta-shrimp-onion pasta-shrimp-spinach pasta-shrimp-asparagus
    pasta-beans-carrot pasta-beans-mushroom pasta-beans-peas pasta-beans-onion pasta-beans-spinach pasta-beans-asparagus
    pasta-chickpea-carrot pasta-chickpea-mushroom pasta-chickpea-peas pasta-chickpea-onion pasta-chickpea-spinach pasta-chickpea-asparagus
  `,
  pasta10: `
    pasta-turkey-pepper pasta-turkey-zucchini pasta-turkey-tomato pasta-turkey-pumpkin pasta-turkey-cauli pasta-turkey-broccoli
    pasta-pork-pepper pasta-pork-zucchini pasta-pork-tomato pasta-pork-pumpkin pasta-pork-cauli pasta-pork-broccoli
    pasta-tofu-pepper pasta-tofu-zucchini pasta-tofu-tomato pasta-tofu-pumpkin pasta-tofu-cauli pasta-tofu-broccoli
    pasta-trout-pepper pasta-trout-zucchini pasta-trout-tomato pasta-trout-pumpkin pasta-trout-cauli pasta-trout-broccoli
    pasta-cod-pepper pasta-cod-zucchini pasta-cod-tomato pasta-cod-pumpkin pasta-cod-cauli pasta-cod-broccoli
    pasta-tilapia-pepper pasta-tilapia-zucchini pasta-tilapia-tomato pasta-tilapia-pumpkin pasta-tilapia-cauli pasta-tilapia-broccoli
  `,
  pasta11: `
    pasta-turkey-carrot pasta-turkey-mushroom pasta-turkey-peas pasta-turkey-onion pasta-turkey-spinach pasta-turkey-asparagus
    pasta-pork-carrot pasta-pork-mushroom pasta-pork-peas pasta-pork-onion pasta-pork-spinach pasta-pork-asparagus
    pasta-tofu-carrot pasta-tofu-mushroom pasta-tofu-peas pasta-tofu-onion pasta-tofu-spinach pasta-tofu-asparagus
    pasta-trout-carrot pasta-trout-mushroom pasta-trout-peas pasta-trout-onion pasta-trout-spinach pasta-trout-asparagus
    pasta-cod-carrot pasta-cod-mushroom pasta-cod-peas pasta-cod-onion pasta-cod-spinach pasta-cod-asparagus
    pasta-tilapia-carrot pasta-tilapia-mushroom pasta-tilapia-peas pasta-tilapia-onion pasta-tilapia-spinach pasta-tilapia-asparagus
  `,
  quinoa00: `
    quinoa-chicken-pepper quinoa-chicken-zucchini quinoa-chicken-tomato quinoa-chicken-pumpkin quinoa-chicken-cauli quinoa-chicken-broccoli
    quinoa-beef-pepper quinoa-beef-zucchini quinoa-beef-tomato quinoa-beef-pumpkin quinoa-beef-cauli quinoa-beef-broccoli
    quinoa-salmon-pepper quinoa-salmon-zucchini quinoa-salmon-tomato quinoa-salmon-pumpkin quinoa-salmon-cauli quinoa-salmon-broccoli
    quinoa-shrimp-pepper quinoa-shrimp-zucchini quinoa-shrimp-tomato quinoa-shrimp-pumpkin quinoa-shrimp-cauli quinoa-shrimp-broccoli
    quinoa-beans-pepper quinoa-beans-zucchini quinoa-beans-tomato quinoa-beans-pumpkin quinoa-beans-cauli quinoa-beans-broccoli
    quinoa-chickpea-pepper quinoa-chickpea-zucchini quinoa-chickpea-tomato quinoa-chickpea-pumpkin quinoa-chickpea-cauli quinoa-chickpea-broccoli
  `,
  quinoa01: `
    quinoa-chicken-carrot quinoa-chicken-mushroom quinoa-chicken-peas quinoa-chicken-onion quinoa-chicken-spinach quinoa-chicken-asparagus
    quinoa-beef-carrot quinoa-beef-mushroom quinoa-beef-peas quinoa-beef-onion quinoa-beef-spinach quinoa-beef-asparagus
    quinoa-salmon-carrot quinoa-salmon-mushroom quinoa-salmon-peas quinoa-salmon-onion quinoa-salmon-spinach quinoa-salmon-asparagus
    quinoa-shrimp-carrot quinoa-shrimp-mushroom quinoa-shrimp-peas quinoa-shrimp-onion quinoa-shrimp-spinach quinoa-shrimp-asparagus
    quinoa-beans-carrot quinoa-beans-mushroom quinoa-beans-peas quinoa-beans-onion quinoa-beans-spinach quinoa-beans-asparagus
    quinoa-chickpea-carrot quinoa-chickpea-mushroom quinoa-chickpea-peas quinoa-chickpea-onion quinoa-chickpea-spinach quinoa-chickpea-asparagus
  `,
  quinoa10: `
    quinoa-turkey-pepper quinoa-turkey-zucchini quinoa-turkey-tomato quinoa-turkey-pumpkin quinoa-turkey-cauli quinoa-turkey-broccoli
    quinoa-pork-pepper quinoa-pork-zucchini quinoa-pork-tomato quinoa-pork-pumpkin quinoa-pork-cauli quinoa-pork-broccoli
    quinoa-tofu-pepper quinoa-tofu-zucchini quinoa-tofu-tomato quinoa-tofu-pumpkin quinoa-tofu-cauli quinoa-tofu-broccoli
    quinoa-trout-pepper quinoa-trout-zucchini quinoa-trout-tomato quinoa-trout-pumpkin quinoa-trout-cauli quinoa-trout-broccoli
    quinoa-cod-pepper quinoa-cod-zucchini quinoa-cod-tomato quinoa-cod-pumpkin quinoa-cod-cauli quinoa-cod-broccoli
    quinoa-tilapia-pepper quinoa-tilapia-zucchini quinoa-tilapia-tomato quinoa-tilapia-pumpkin quinoa-tilapia-cauli quinoa-tilapia-broccoli
  `,
  quinoa11: `
    quinoa-turkey-carrot quinoa-turkey-mushroom quinoa-turkey-peas quinoa-turkey-onion quinoa-turkey-spinach quinoa-turkey-asparagus
    quinoa-pork-carrot quinoa-pork-mushroom quinoa-pork-peas quinoa-pork-onion quinoa-pork-spinach quinoa-pork-asparagus
    quinoa-tofu-carrot quinoa-tofu-mushroom quinoa-tofu-peas quinoa-tofu-onion quinoa-tofu-spinach quinoa-tofu-asparagus
    quinoa-trout-carrot quinoa-trout-mushroom quinoa-trout-peas quinoa-trout-onion quinoa-trout-spinach quinoa-trout-asparagus
    quinoa-cod-carrot quinoa-cod-mushroom quinoa-cod-peas quinoa-cod-onion quinoa-cod-spinach quinoa-cod-asparagus
    quinoa-tilapia-carrot quinoa-tilapia-mushroom quinoa-tilapia-peas quinoa-tilapia-onion quinoa-tilapia-spinach quinoa-tilapia-asparagus
  `,
  barley00: `
    barley-chicken-pepper barley-chicken-zucchini barley-chicken-tomato barley-chicken-pumpkin barley-chicken-cauli barley-chicken-broccoli
    barley-beef-pepper barley-beef-zucchini barley-beef-tomato barley-beef-pumpkin barley-beef-cauli barley-beef-broccoli
    barley-salmon-pepper barley-salmon-zucchini barley-salmon-tomato barley-salmon-pumpkin barley-salmon-cauli barley-salmon-broccoli
    barley-shrimp-pepper barley-shrimp-zucchini barley-shrimp-tomato barley-shrimp-pumpkin barley-shrimp-cauli barley-shrimp-broccoli
    barley-beans-pepper barley-beans-zucchini barley-beans-tomato barley-beans-pumpkin barley-beans-cauli barley-beans-broccoli
    barley-chickpea-pepper barley-chickpea-zucchini barley-chickpea-tomato barley-chickpea-pumpkin barley-chickpea-cauli barley-chickpea-broccoli
  `,
  barley01: `
    barley-chicken-carrot barley-chicken-mushroom barley-chicken-peas barley-chicken-onion barley-chicken-spinach barley-chicken-asparagus
    barley-beef-carrot barley-beef-mushroom barley-beef-peas barley-beef-onion barley-beef-spinach barley-beef-asparagus
    barley-salmon-carrot barley-salmon-mushroom barley-salmon-peas barley-salmon-onion barley-salmon-spinach barley-salmon-asparagus
    barley-shrimp-carrot barley-shrimp-mushroom barley-shrimp-peas barley-shrimp-onion barley-shrimp-spinach barley-shrimp-asparagus
    barley-beans-carrot barley-beans-mushroom barley-beans-peas barley-beans-onion barley-beans-spinach barley-beans-asparagus
    barley-chickpea-carrot barley-chickpea-mushroom barley-chickpea-peas barley-chickpea-onion barley-chickpea-spinach barley-chickpea-asparagus
  `,
  barley10: `
    barley-turkey-pepper barley-turkey-zucchini barley-turkey-tomato barley-turkey-pumpkin barley-turkey-cauli barley-turkey-broccoli
    barley-pork-pepper barley-pork-zucchini barley-pork-tomato barley-pork-pumpkin barley-pork-cauli barley-pork-broccoli
    barley-tofu-pepper barley-tofu-zucchini barley-tofu-tomato barley-tofu-pumpkin barley-tofu-cauli barley-tofu-broccoli
    barley-trout-pepper barley-trout-zucchini barley-trout-tomato barley-trout-pumpkin barley-trout-cauli barley-trout-broccoli
    barley-cod-pepper barley-cod-zucchini barley-cod-tomato barley-cod-pumpkin barley-cod-cauli barley-cod-broccoli
    barley-tilapia-pepper barley-tilapia-zucchini barley-tilapia-tomato barley-tilapia-pumpkin barley-tilapia-cauli barley-tilapia-broccoli
  `,
  barley11: `
    barley-turkey-carrot barley-turkey-mushroom barley-turkey-peas barley-turkey-onion barley-turkey-spinach barley-turkey-asparagus
    barley-pork-carrot barley-pork-mushroom barley-pork-peas barley-pork-onion barley-pork-spinach barley-pork-asparagus
    barley-tofu-carrot barley-tofu-mushroom barley-tofu-peas barley-tofu-onion barley-tofu-spinach barley-tofu-asparagus
    barley-trout-carrot barley-trout-mushroom barley-trout-peas barley-trout-onion barley-trout-spinach barley-trout-asparagus
    barley-cod-carrot barley-cod-mushroom barley-cod-peas barley-cod-onion barley-cod-spinach barley-cod-asparagus
    barley-tilapia-carrot barley-tilapia-mushroom barley-tilapia-peas barley-tilapia-onion barley-tilapia-spinach barley-tilapia-asparagus
  `,
  bulgur00: `
    bulgur-chicken-pepper bulgur-chicken-zucchini bulgur-chicken-tomato bulgur-chicken-pumpkin bulgur-chicken-cauli bulgur-chicken-broccoli
    bulgur-beef-pepper bulgur-beef-zucchini bulgur-beef-tomato bulgur-beef-pumpkin bulgur-beef-cauli bulgur-beef-broccoli
    bulgur-salmon-pepper bulgur-salmon-zucchini bulgur-salmon-tomato bulgur-salmon-pumpkin bulgur-salmon-cauli bulgur-salmon-broccoli
    bulgur-shrimp-pepper bulgur-shrimp-zucchini bulgur-shrimp-tomato bulgur-shrimp-pumpkin bulgur-shrimp-cauli bulgur-shrimp-broccoli
    bulgur-beans-pepper bulgur-beans-zucchini bulgur-beans-tomato bulgur-beans-pumpkin bulgur-beans-cauli bulgur-beans-broccoli
    bulgur-chickpea-pepper bulgur-chickpea-zucchini bulgur-chickpea-tomato bulgur-chickpea-pumpkin bulgur-chickpea-cauli bulgur-chickpea-broccoli
  `,
  bulgur01: `
    bulgur-chicken-carrot bulgur-chicken-mushroom bulgur-chicken-peas bulgur-chicken-onion bulgur-chicken-spinach bulgur-chicken-asparagus
    bulgur-beef-carrot bulgur-beef-mushroom bulgur-beef-peas bulgur-beef-onion bulgur-beef-spinach bulgur-beef-asparagus
    bulgur-salmon-carrot bulgur-salmon-mushroom bulgur-salmon-peas bulgur-salmon-onion bulgur-salmon-spinach bulgur-salmon-asparagus
    bulgur-shrimp-carrot bulgur-shrimp-mushroom bulgur-shrimp-peas bulgur-shrimp-onion bulgur-shrimp-spinach bulgur-shrimp-asparagus
    bulgur-beans-carrot bulgur-beans-mushroom bulgur-beans-peas bulgur-beans-onion bulgur-beans-spinach bulgur-beans-asparagus
    bulgur-chickpea-carrot bulgur-chickpea-mushroom bulgur-chickpea-peas bulgur-chickpea-onion bulgur-chickpea-spinach bulgur-chickpea-asparagus
  `,
  bulgur10: `
    bulgur-turkey-pepper bulgur-turkey-zucchini bulgur-turkey-tomato bulgur-turkey-pumpkin bulgur-turkey-cauli bulgur-turkey-broccoli
    bulgur-pork-pepper bulgur-pork-zucchini bulgur-pork-tomato bulgur-pork-pumpkin bulgur-pork-cauli bulgur-pork-broccoli
    bulgur-tofu-pepper bulgur-tofu-zucchini bulgur-tofu-tomato bulgur-tofu-pumpkin bulgur-tofu-cauli bulgur-tofu-broccoli
    bulgur-trout-pepper bulgur-trout-zucchini bulgur-trout-tomato bulgur-trout-pumpkin bulgur-trout-cauli bulgur-trout-broccoli
    bulgur-cod-pepper bulgur-cod-zucchini bulgur-cod-tomato bulgur-cod-pumpkin bulgur-cod-cauli bulgur-cod-broccoli
    bulgur-tilapia-pepper bulgur-tilapia-zucchini bulgur-tilapia-tomato bulgur-tilapia-pumpkin bulgur-tilapia-cauli bulgur-tilapia-broccoli
  `,
  bulgur11: `
    bulgur-turkey-carrot bulgur-turkey-mushroom bulgur-turkey-peas bulgur-turkey-onion bulgur-turkey-spinach bulgur-turkey-asparagus
    bulgur-pork-carrot bulgur-pork-mushroom bulgur-pork-peas bulgur-pork-onion bulgur-pork-spinach bulgur-pork-asparagus
    bulgur-tofu-carrot bulgur-tofu-mushroom bulgur-tofu-peas bulgur-tofu-onion bulgur-tofu-spinach bulgur-tofu-asparagus
    bulgur-trout-carrot bulgur-trout-mushroom bulgur-trout-peas bulgur-trout-onion bulgur-trout-spinach bulgur-trout-asparagus
    bulgur-cod-carrot bulgur-cod-mushroom bulgur-cod-peas bulgur-cod-onion bulgur-cod-spinach bulgur-cod-asparagus
    bulgur-tilapia-carrot bulgur-tilapia-mushroom bulgur-tilapia-peas bulgur-tilapia-onion bulgur-tilapia-spinach bulgur-tilapia-asparagus
  `,
  millet00: `
    millet-chicken-pepper millet-chicken-zucchini millet-chicken-tomato millet-chicken-pumpkin millet-chicken-cauli millet-chicken-broccoli
    millet-beef-pepper millet-beef-zucchini millet-beef-tomato millet-beef-pumpkin millet-beef-cauli millet-beef-broccoli
    millet-salmon-pepper millet-salmon-zucchini millet-salmon-tomato millet-salmon-pumpkin millet-salmon-cauli millet-salmon-broccoli
    millet-shrimp-pepper millet-shrimp-zucchini millet-shrimp-tomato millet-shrimp-pumpkin millet-shrimp-cauli millet-shrimp-broccoli
    millet-beans-pepper millet-beans-zucchini millet-beans-tomato millet-beans-pumpkin millet-beans-cauli millet-beans-broccoli
    millet-chickpea-pepper millet-chickpea-zucchini millet-chickpea-tomato millet-chickpea-pumpkin millet-chickpea-cauli millet-chickpea-broccoli
  `,
  millet01: `
    millet-chicken-carrot millet-chicken-mushroom millet-chicken-peas millet-chicken-onion millet-chicken-spinach millet-chicken-asparagus
    millet-beef-carrot millet-beef-mushroom millet-beef-peas millet-beef-onion millet-beef-spinach millet-beef-asparagus
    millet-salmon-carrot millet-salmon-mushroom millet-salmon-peas millet-salmon-onion millet-salmon-spinach millet-salmon-asparagus
    millet-shrimp-carrot millet-shrimp-mushroom millet-shrimp-peas millet-shrimp-onion millet-shrimp-spinach millet-shrimp-asparagus
    millet-beans-carrot millet-beans-mushroom millet-beans-peas millet-beans-onion millet-beans-spinach millet-beans-asparagus
    millet-chickpea-carrot millet-chickpea-mushroom millet-chickpea-peas millet-chickpea-onion millet-chickpea-spinach millet-chickpea-asparagus
  `,
  millet10: `
    millet-turkey-pepper millet-turkey-zucchini millet-turkey-tomato millet-turkey-pumpkin millet-turkey-cauli millet-turkey-broccoli
    millet-pork-pepper millet-pork-zucchini millet-pork-tomato millet-pork-pumpkin millet-pork-cauli millet-pork-broccoli
    millet-tofu-pepper millet-tofu-zucchini millet-tofu-tomato millet-tofu-pumpkin millet-tofu-cauli millet-tofu-broccoli
    millet-trout-pepper millet-trout-zucchini millet-trout-tomato millet-trout-pumpkin millet-trout-cauli millet-trout-broccoli
    millet-cod-pepper millet-cod-zucchini millet-cod-tomato millet-cod-pumpkin millet-cod-cauli millet-cod-broccoli
    millet-tilapia-pepper millet-tilapia-zucchini millet-tilapia-tomato millet-tilapia-pumpkin millet-tilapia-cauli millet-tilapia-broccoli
  `,
  millet11: `
    millet-turkey-carrot millet-turkey-mushroom millet-turkey-peas millet-turkey-onion millet-turkey-spinach millet-turkey-asparagus
    millet-pork-carrot millet-pork-mushroom millet-pork-peas millet-pork-onion millet-pork-spinach millet-pork-asparagus
    millet-tofu-carrot millet-tofu-mushroom millet-tofu-peas millet-tofu-onion millet-tofu-spinach millet-tofu-asparagus
    millet-trout-carrot millet-trout-mushroom millet-trout-peas millet-trout-onion millet-trout-spinach millet-trout-asparagus
    millet-cod-carrot millet-cod-mushroom millet-cod-peas millet-cod-onion millet-cod-spinach millet-cod-asparagus
    millet-tilapia-carrot millet-tilapia-mushroom millet-tilapia-peas millet-tilapia-onion millet-tilapia-spinach millet-tilapia-asparagus
  `,
  couscous00: `
    couscous-chicken-pepper couscous-chicken-zucchini couscous-chicken-tomato couscous-chicken-pumpkin couscous-chicken-cauli couscous-chicken-broccoli
    couscous-beef-pepper couscous-beef-zucchini couscous-beef-tomato couscous-beef-pumpkin couscous-beef-cauli couscous-beef-broccoli
    couscous-salmon-pepper couscous-salmon-zucchini couscous-salmon-tomato couscous-salmon-pumpkin couscous-salmon-cauli couscous-salmon-broccoli
    couscous-shrimp-pepper couscous-shrimp-zucchini couscous-shrimp-tomato couscous-shrimp-pumpkin couscous-shrimp-cauli couscous-shrimp-broccoli
    couscous-beans-pepper couscous-beans-zucchini couscous-beans-tomato couscous-beans-pumpkin couscous-beans-cauli couscous-beans-broccoli
    couscous-chickpea-pepper couscous-chickpea-zucchini couscous-chickpea-tomato couscous-chickpea-pumpkin couscous-chickpea-cauli couscous-chickpea-broccoli
  `,
  couscous01: `
    couscous-chicken-carrot couscous-chicken-mushroom couscous-chicken-peas couscous-chicken-onion couscous-chicken-spinach couscous-chicken-asparagus
    couscous-beef-carrot couscous-beef-mushroom couscous-beef-peas couscous-beef-onion couscous-beef-spinach couscous-beef-asparagus
    couscous-salmon-carrot couscous-salmon-mushroom couscous-salmon-peas couscous-salmon-onion couscous-salmon-spinach couscous-salmon-asparagus
    couscous-shrimp-carrot couscous-shrimp-mushroom couscous-shrimp-peas couscous-shrimp-onion couscous-shrimp-spinach couscous-shrimp-asparagus
    couscous-beans-carrot couscous-beans-mushroom couscous-beans-peas couscous-beans-onion couscous-beans-spinach couscous-beans-asparagus
    couscous-chickpea-carrot couscous-chickpea-mushroom couscous-chickpea-peas couscous-chickpea-onion couscous-chickpea-spinach couscous-chickpea-asparagus
  `,
  couscous10: `
    couscous-turkey-pepper couscous-turkey-zucchini couscous-turkey-tomato couscous-turkey-pumpkin couscous-turkey-cauli couscous-turkey-broccoli
    couscous-pork-pepper couscous-pork-zucchini couscous-pork-tomato couscous-pork-pumpkin couscous-pork-cauli couscous-pork-broccoli
    couscous-tofu-pepper couscous-tofu-zucchini couscous-tofu-tomato couscous-tofu-pumpkin couscous-tofu-cauli couscous-tofu-broccoli
    couscous-trout-pepper couscous-trout-zucchini couscous-trout-tomato couscous-trout-pumpkin couscous-trout-cauli couscous-trout-broccoli
    couscous-cod-pepper couscous-cod-zucchini couscous-cod-tomato couscous-cod-pumpkin couscous-cod-cauli couscous-cod-broccoli
    couscous-tilapia-pepper couscous-tilapia-zucchini couscous-tilapia-tomato couscous-tilapia-pumpkin couscous-tilapia-cauli couscous-tilapia-broccoli
  `,
  couscous11: `
    couscous-turkey-carrot couscous-turkey-mushroom couscous-turkey-peas couscous-turkey-onion couscous-turkey-spinach couscous-turkey-asparagus
    couscous-pork-carrot couscous-pork-mushroom couscous-pork-peas couscous-pork-onion couscous-pork-spinach couscous-pork-asparagus
    couscous-tofu-carrot couscous-tofu-mushroom couscous-tofu-peas couscous-tofu-onion couscous-tofu-spinach couscous-tofu-asparagus
    couscous-trout-carrot couscous-trout-mushroom couscous-trout-peas couscous-trout-onion couscous-trout-spinach couscous-trout-asparagus
    couscous-cod-carrot couscous-cod-mushroom couscous-cod-peas couscous-cod-onion couscous-cod-spinach couscous-cod-asparagus
    couscous-tilapia-carrot couscous-tilapia-mushroom couscous-tilapia-peas couscous-tilapia-onion couscous-tilapia-spinach couscous-tilapia-asparagus
  `,
  lentil00: `
    lentil-chicken-pepper lentil-chicken-zucchini lentil-chicken-tomato lentil-chicken-pumpkin lentil-chicken-cauli lentil-chicken-broccoli
    lentil-beef-pepper lentil-beef-zucchini lentil-beef-tomato lentil-beef-pumpkin lentil-beef-cauli lentil-beef-broccoli
    lentil-salmon-pepper lentil-salmon-zucchini lentil-salmon-tomato lentil-salmon-pumpkin lentil-salmon-cauli lentil-salmon-broccoli
    lentil-shrimp-pepper lentil-shrimp-zucchini lentil-shrimp-tomato lentil-shrimp-pumpkin lentil-shrimp-cauli lentil-shrimp-broccoli
    - - - - - -
    - - - - - -
  `,
  lentil01: `
    lentil-chicken-carrot lentil-chicken-mushroom lentil-chicken-peas lentil-chicken-onion lentil-chicken-spinach lentil-chicken-asparagus
    lentil-beef-carrot lentil-beef-mushroom lentil-beef-peas lentil-beef-onion lentil-beef-spinach lentil-beef-asparagus
    lentil-salmon-carrot lentil-salmon-mushroom lentil-salmon-peas lentil-salmon-onion lentil-salmon-spinach lentil-salmon-asparagus
    lentil-shrimp-carrot lentil-shrimp-mushroom lentil-shrimp-peas lentil-shrimp-onion lentil-shrimp-spinach lentil-shrimp-asparagus
    - - - - - -
    - - - - - -
  `,
  lentil10: `
    lentil-turkey-pepper lentil-turkey-zucchini lentil-turkey-tomato lentil-turkey-pumpkin lentil-turkey-cauli lentil-turkey-broccoli
    lentil-pork-pepper lentil-pork-zucchini lentil-pork-tomato lentil-pork-pumpkin lentil-pork-cauli lentil-pork-broccoli
    lentil-tofu-pepper lentil-tofu-zucchini lentil-tofu-tomato lentil-tofu-pumpkin lentil-tofu-cauli lentil-tofu-broccoli
    lentil-trout-pepper lentil-trout-zucchini lentil-trout-tomato lentil-trout-pumpkin lentil-trout-cauli lentil-trout-broccoli
    lentil-cod-pepper lentil-cod-zucchini lentil-cod-tomato lentil-cod-pumpkin lentil-cod-cauli lentil-cod-broccoli
    lentil-tilapia-pepper lentil-tilapia-zucchini lentil-tilapia-tomato lentil-tilapia-pumpkin lentil-tilapia-cauli lentil-tilapia-broccoli
  `,
  lentil11: `
    lentil-turkey-carrot lentil-turkey-mushroom lentil-turkey-peas lentil-turkey-onion lentil-turkey-spinach lentil-turkey-asparagus
    lentil-pork-carrot lentil-pork-mushroom lentil-pork-peas lentil-pork-onion lentil-pork-spinach lentil-pork-asparagus
    lentil-tofu-carrot lentil-tofu-mushroom lentil-tofu-peas lentil-tofu-onion lentil-tofu-spinach lentil-tofu-asparagus
    lentil-trout-carrot lentil-trout-mushroom lentil-trout-peas lentil-trout-onion lentil-trout-spinach lentil-trout-asparagus
    lentil-cod-carrot lentil-cod-mushroom lentil-cod-peas lentil-cod-onion lentil-cod-spinach lentil-cod-asparagus
    lentil-tilapia-carrot lentil-tilapia-mushroom lentil-tilapia-peas lentil-tilapia-onion lentil-tilapia-spinach lentil-tilapia-asparagus
  `,
  farm0: `
    buck-chicken-celery buck-chicken-cabbage buck-chicken-eggplant rice-chicken-celery rice-chicken-cabbage rice-chicken-eggplant
    buck-pork-celery buck-pork-cabbage buck-pork-eggplant rice-pork-celery rice-pork-cabbage rice-pork-eggplant
    buck-turkey-celery buck-turkey-cabbage buck-turkey-eggplant rice-turkey-celery rice-turkey-cabbage rice-turkey-eggplant
    buck-beef-celery buck-beef-cabbage buck-beef-eggplant rice-beef-celery rice-beef-cabbage rice-beef-eggplant
    buck-tofu-celery buck-tofu-cabbage buck-tofu-eggplant rice-tofu-celery rice-tofu-cabbage rice-tofu-eggplant
    buck-beans-celery buck-beans-cabbage buck-beans-eggplant rice-beans-celery rice-beans-cabbage rice-beans-eggplant
  `,
  farm2: `
    pasta-chicken-celery pasta-chicken-cabbage pasta-chicken-eggplant quinoa-chicken-celery quinoa-chicken-cabbage quinoa-chicken-eggplant
    pasta-pork-celery pasta-pork-cabbage pasta-pork-eggplant quinoa-pork-celery quinoa-pork-cabbage quinoa-pork-eggplant
    pasta-turkey-celery pasta-turkey-cabbage pasta-turkey-eggplant quinoa-turkey-celery quinoa-turkey-cabbage quinoa-turkey-eggplant
    pasta-beef-celery pasta-beef-cabbage pasta-beef-eggplant quinoa-beef-celery quinoa-beef-cabbage quinoa-beef-eggplant
    pasta-tofu-celery pasta-tofu-cabbage pasta-tofu-eggplant quinoa-tofu-celery quinoa-tofu-cabbage quinoa-tofu-eggplant
    pasta-beans-celery pasta-beans-cabbage pasta-beans-eggplant quinoa-beans-celery quinoa-beans-cabbage quinoa-beans-eggplant
  `,
  farm4: `
    barley-chicken-celery barley-chicken-cabbage barley-chicken-eggplant bulgur-chicken-celery bulgur-chicken-cabbage bulgur-chicken-eggplant
    barley-pork-celery barley-pork-cabbage barley-pork-eggplant bulgur-pork-celery bulgur-pork-cabbage bulgur-pork-eggplant
    barley-turkey-celery barley-turkey-cabbage barley-turkey-eggplant bulgur-turkey-celery bulgur-turkey-cabbage bulgur-turkey-eggplant
    barley-beef-celery barley-beef-cabbage barley-beef-eggplant bulgur-beef-celery bulgur-beef-cabbage bulgur-beef-eggplant
    barley-tofu-celery barley-tofu-cabbage barley-tofu-eggplant bulgur-tofu-celery bulgur-tofu-cabbage bulgur-tofu-eggplant
    barley-beans-celery barley-beans-cabbage barley-beans-eggplant bulgur-beans-celery bulgur-beans-cabbage bulgur-beans-eggplant
  `,
  farm6: `
    millet-chicken-celery millet-chicken-cabbage millet-chicken-eggplant couscous-chicken-celery couscous-chicken-cabbage couscous-chicken-eggplant
    millet-pork-celery millet-pork-cabbage millet-pork-eggplant couscous-pork-celery couscous-pork-cabbage couscous-pork-eggplant
    millet-turkey-celery millet-turkey-cabbage millet-turkey-eggplant couscous-turkey-celery couscous-turkey-cabbage couscous-turkey-eggplant
    millet-beef-celery millet-beef-cabbage millet-beef-eggplant couscous-beef-celery couscous-beef-cabbage couscous-beef-eggplant
    millet-tofu-celery millet-tofu-cabbage millet-tofu-eggplant couscous-tofu-celery couscous-tofu-cabbage couscous-tofu-eggplant
    millet-beans-celery millet-beans-cabbage millet-beans-eggplant couscous-beans-celery couscous-beans-cabbage couscous-beans-eggplant
  `,
  farm8: `
    lentil-chicken-celery lentil-chicken-cabbage lentil-chicken-eggplant - - -
    lentil-pork-celery lentil-pork-cabbage lentil-pork-eggplant - - -
    lentil-turkey-celery lentil-turkey-cabbage lentil-turkey-eggplant - - -
    lentil-beef-celery lentil-beef-cabbage lentil-beef-eggplant - - -
    lentil-tofu-celery lentil-tofu-cabbage lentil-tofu-eggplant - - -
    lentil-salmon-celery - - quinoa-salmon-celery rice-salmon-celery buck-salmon-celery
  `,
  fish0: `
    - - pasta-salmon-celery - barley-salmon-celery bulgur-salmon-celery
    buck-trout-celery rice-trout-celery pasta-trout-celery quinoa-trout-celery barley-trout-celery bulgur-trout-celery
    buck-cod-celery rice-cod-celery pasta-cod-celery quinoa-cod-celery barley-cod-celery bulgur-cod-celery
    buck-tilapia-celery rice-tilapia-celery pasta-tilapia-celery quinoa-tilapia-celery barley-tilapia-celery bulgur-tilapia-celery
    buck-shrimp-celery rice-shrimp-celery pasta-shrimp-celery quinoa-shrimp-celery barley-shrimp-celery bulgur-shrimp-celery
    buck-chickpea-celery rice-chickpea-celery pasta-chickpea-celery quinoa-chickpea-celery barley-chickpea-celery bulgur-chickpea-celery
  `,
  fish1: `
    millet-salmon-celery couscous-salmon-celery - - - -
    millet-trout-celery couscous-trout-celery lentil-trout-celery - - -
    millet-cod-celery couscous-cod-celery lentil-cod-celery - - -
    millet-tilapia-celery couscous-tilapia-celery lentil-tilapia-celery - - -
    millet-shrimp-celery couscous-shrimp-celery lentil-shrimp-celery - - -
    millet-chickpea-celery couscous-chickpea-celery - - - -
  `,
  veggie0: `
    - buck-carrot-onion buck-broccoli-mushroom buck-tomato-eggplant buck-spinach-tomato buck-cauli-peas
    rice-zucchini-pepper rice-carrot-onion rice-broccoli-mushroom rice-tomato-eggplant rice-spinach-tomato rice-cauli-peas
    pasta-zucchini-pepper pasta-carrot-onion - - - pasta-cauli-peas
    quinoa-zucchini-pepper quinoa-carrot-onion quinoa-broccoli-mushroom quinoa-tomato-eggplant quinoa-spinach-tomato quinoa-cauli-peas
    barley-zucchini-pepper barley-carrot-onion barley-broccoli-mushroom barley-tomato-eggplant barley-spinach-tomato barley-cauli-peas
    bulgur-zucchini-pepper bulgur-carrot-onion bulgur-broccoli-mushroom bulgur-tomato-eggplant bulgur-spinach-tomato bulgur-cauli-peas
  `,
  veggie1: `
    buck-cabbage-carrot buck-pumpkin-onion buck-pepper-peas buck-asparagus-tomato - buck-zucchini-tomato
    rice-cabbage-carrot rice-pumpkin-onion rice-pepper-peas rice-asparagus-tomato rice-mushroom-spinach rice-zucchini-tomato
    pasta-cabbage-carrot pasta-pumpkin-onion pasta-pepper-peas - pasta-mushroom-spinach -
    quinoa-cabbage-carrot quinoa-pumpkin-onion quinoa-pepper-peas quinoa-asparagus-tomato quinoa-mushroom-spinach quinoa-zucchini-tomato
    barley-cabbage-carrot barley-pumpkin-onion barley-pepper-peas barley-asparagus-tomato barley-mushroom-spinach barley-zucchini-tomato
    bulgur-cabbage-carrot bulgur-pumpkin-onion bulgur-pepper-peas bulgur-asparagus-tomato bulgur-mushroom-spinach bulgur-zucchini-tomato
  `,
  veggie2: `
    millet-broccoli-carrot millet-celery-pepper millet-mushroom-pepper millet-eggplant-zucchini millet-chickpea-cabbage millet-chickpea-eggplant
    couscous-broccoli-carrot couscous-celery-pepper couscous-mushroom-pepper couscous-eggplant-zucchini couscous-chickpea-cabbage couscous-chickpea-eggplant
    lentil-broccoli-carrot lentil-celery-pepper lentil-mushroom-pepper lentil-eggplant-zucchini - -
    buck-broccoli-carrot buck-celery-pepper buck-mushroom-pepper buck-eggplant-zucchini buck-chickpea-cabbage buck-chickpea-eggplant
    rice-broccoli-carrot rice-celery-pepper rice-mushroom-pepper rice-eggplant-zucchini rice-chickpea-cabbage rice-chickpea-eggplant
    pasta-broccoli-carrot pasta-celery-pepper pasta-mushroom-pepper pasta-eggplant-zucchini pasta-chickpea-cabbage pasta-chickpea-eggplant
  `,
  veggie3: `
    quinoa-broccoli-carrot quinoa-celery-pepper quinoa-mushroom-pepper quinoa-eggplant-zucchini quinoa-chickpea-cabbage quinoa-chickpea-eggplant
    barley-broccoli-carrot barley-celery-pepper barley-mushroom-pepper barley-eggplant-zucchini barley-chickpea-cabbage barley-chickpea-eggplant
    bulgur-broccoli-carrot bulgur-celery-pepper bulgur-mushroom-pepper bulgur-eggplant-zucchini bulgur-chickpea-cabbage bulgur-chickpea-eggplant
    - - - - - -
    - - - - - -
    - - - - - -
  `,
  veggie4: `
    millet-zucchini-pepper millet-carrot-onion millet-broccoli-mushroom millet-tomato-eggplant millet-spinach-tomato millet-cauli-peas
    couscous-zucchini-pepper couscous-carrot-onion couscous-broccoli-mushroom couscous-tomato-eggplant couscous-spinach-tomato couscous-cauli-peas
    lentil-zucchini-pepper lentil-carrot-onion lentil-broccoli-mushroom lentil-tomato-eggplant lentil-spinach-tomato lentil-cauli-peas
    - - - - - -
    - - - - - -
    - - - - - -
  `,
  veggie5: `
    millet-cabbage-carrot millet-pumpkin-onion millet-pepper-peas millet-asparagus-tomato millet-mushroom-spinach millet-zucchini-tomato
    couscous-cabbage-carrot couscous-pumpkin-onion couscous-pepper-peas couscous-asparagus-tomato couscous-mushroom-spinach couscous-zucchini-tomato
    lentil-cabbage-carrot lentil-pumpkin-onion lentil-pepper-peas lentil-asparagus-tomato lentil-mushroom-spinach lentil-zucchini-tomato
    - - - - - -
    - - - - - -
    - - - - - -
  `,
  soup0: `
    - soup-buck-broccoli soup-buck-tomato soup-buck-cauli soup-buck-mushroom soup-buck-peas
    soup-rice-potato soup-rice-broccoli soup-rice-tomato soup-rice-cauli soup-rice-mushroom soup-rice-peas
    soup-pasta-potato soup-pasta-broccoli soup-pasta-tomato soup-pasta-cauli soup-pasta-mushroom soup-pasta-peas
    soup-quinoa-potato soup-quinoa-broccoli soup-quinoa-tomato soup-quinoa-cauli soup-quinoa-mushroom soup-quinoa-peas
    soup-barley-potato soup-barley-broccoli soup-barley-tomato soup-barley-cauli soup-barley-mushroom soup-barley-peas
    soup-bulgur-potato soup-bulgur-broccoli soup-bulgur-tomato soup-bulgur-cauli soup-bulgur-mushroom soup-bulgur-peas
  `,
  soup1: `
    soup-buck-asparagus soup-buck-zucchini soup-buck-pumpkin soup-buck-pepper soup-buck-spinach soup-buck-cabbage
    soup-rice-asparagus soup-rice-zucchini soup-rice-pumpkin soup-rice-pepper soup-rice-spinach soup-rice-cabbage
    soup-pasta-asparagus soup-pasta-zucchini soup-pasta-pumpkin soup-pasta-pepper soup-pasta-spinach soup-pasta-cabbage
    soup-quinoa-asparagus soup-quinoa-zucchini soup-quinoa-pumpkin soup-quinoa-pepper soup-quinoa-spinach soup-quinoa-cabbage
    soup-barley-asparagus soup-barley-zucchini soup-barley-pumpkin soup-barley-pepper soup-barley-spinach soup-barley-cabbage
    soup-bulgur-asparagus soup-bulgur-zucchini soup-bulgur-pumpkin soup-bulgur-pepper soup-bulgur-spinach soup-bulgur-cabbage
  `,
  soup2: `
    soup-millet-celery soup-millet-eggplant soup-millet-potato soup-millet-broccoli soup-millet-tomato soup-millet-cauli
    soup-lentil-celery soup-lentil-eggplant soup-lentil-potato soup-lentil-broccoli soup-lentil-tomato soup-lentil-cauli
    soup-barley-celery soup-barley-eggplant - - - -
    soup-bulgur-celery soup-bulgur-eggplant - - - -
    soup-buck-celery soup-buck-eggplant - - - -
    soup-pasta-celery soup-pasta-eggplant - - - -
  `,
  soup3: `
    soup-millet-mushroom soup-millet-peas soup-millet-asparagus soup-millet-zucchini soup-millet-pumpkin soup-millet-pepper
    soup-lentil-mushroom soup-lentil-peas soup-lentil-asparagus soup-lentil-zucchini soup-lentil-pumpkin soup-lentil-pepper
    - - - - - -
    - - - - - -
    - - - - - -
    - - - - - -
  `,
  soup4: `
    - - soup-millet-spinach soup-millet-cabbage - -
    - - soup-lentil-spinach soup-lentil-cabbage - -
    - - - - - -
    soup-rice-celery soup-rice-eggplant - - - -
    - - - - - -
    soup-quinoa-celery soup-quinoa-eggplant - - - -
  `,
  salad0: `
    salad-tuna-tomato-carrot salad-tuna-tomato-cucumber salad-tuna-tomato-radish salad-tuna-tomato-celery salad-tuna-tomato-pepper -
    salad-roast-tomato-carrot salad-roast-tomato-cucumber salad-roast-tomato-radish salad-roast-tomato-celery salad-roast-tomato-pepper salad-roast-tomato-avocado
    salad-feta-tomato-carrot - salad-feta-tomato-radish salad-feta-tomato-celery salad-feta-tomato-pepper salad-feta-tomato-avocado
    salad-chickpea-tomato-carrot salad-chickpea-tomato-cucumber salad-chickpea-tomato-radish salad-chickpea-tomato-celery salad-chickpea-tomato-pepper salad-chickpea-tomato-avocado
    salad-beans-tomato-carrot salad-beans-tomato-cucumber salad-beans-tomato-radish salad-beans-tomato-celery salad-beans-tomato-pepper salad-beans-tomato-avocado
    salad-tofu-tomato-carrot salad-tofu-tomato-cucumber salad-tofu-tomato-radish salad-tofu-tomato-celery salad-tofu-tomato-pepper salad-tofu-tomato-avocado
  `,
  salad1: `
    salad-tuna-tomato-cabbage salad-tuna-tomato-spinach salad-tuna-carrot-cucumber - salad-tuna-carrot-celery salad-tuna-carrot-pepper
    salad-roast-tomato-cabbage - salad-roast-carrot-cucumber - salad-roast-carrot-celery salad-roast-carrot-pepper
    salad-feta-tomato-cabbage salad-feta-tomato-spinach salad-feta-carrot-cucumber - salad-feta-carrot-celery salad-feta-carrot-pepper
    salad-chickpea-tomato-cabbage salad-chickpea-tomato-spinach salad-chickpea-carrot-cucumber - salad-chickpea-carrot-celery salad-chickpea-carrot-pepper
    salad-beans-tomato-cabbage salad-beans-tomato-spinach salad-beans-carrot-cucumber - salad-beans-carrot-celery salad-beans-carrot-pepper
    salad-tofu-tomato-cabbage salad-tofu-tomato-spinach salad-tofu-carrot-cucumber - salad-tofu-carrot-celery salad-tofu-carrot-pepper
  `,
  salad2: `
    - salad-tuna-carrot-cabbage salad-tuna-carrot-spinach salad-tuna-cucumber-radish salad-tuna-cucumber-celery salad-tuna-cucumber-pepper
    - salad-roast-carrot-cabbage salad-roast-carrot-spinach salad-roast-cucumber-radish salad-roast-cucumber-celery salad-roast-cucumber-pepper
    - salad-feta-carrot-cabbage salad-feta-carrot-spinach salad-feta-cucumber-radish salad-feta-cucumber-celery salad-feta-cucumber-pepper
    - salad-chickpea-carrot-cabbage salad-chickpea-carrot-spinach salad-chickpea-cucumber-radish salad-chickpea-cucumber-celery salad-chickpea-cucumber-pepper
    - salad-beans-carrot-cabbage salad-beans-carrot-spinach salad-beans-cucumber-radish salad-beans-cucumber-celery salad-beans-cucumber-pepper
    - salad-tofu-carrot-cabbage salad-tofu-carrot-spinach salad-tofu-cucumber-radish salad-tofu-cucumber-celery salad-tofu-cucumber-pepper
  `,
  salad3: `
    salad-tuna-cucumber-avocado salad-tuna-cucumber-cabbage salad-tuna-cucumber-spinach salad-tuna-radish-celery salad-tuna-radish-pepper salad-tuna-radish-avocado
    salad-roast-cucumber-avocado salad-roast-cucumber-cabbage salad-roast-cucumber-spinach salad-roast-radish-celery salad-roast-radish-pepper salad-roast-radish-avocado
    salad-feta-cucumber-avocado salad-feta-cucumber-cabbage salad-feta-cucumber-spinach salad-feta-radish-celery salad-feta-radish-pepper salad-feta-radish-avocado
    salad-chickpea-cucumber-avocado salad-chickpea-cucumber-cabbage salad-chickpea-cucumber-spinach salad-chickpea-radish-celery salad-chickpea-radish-pepper salad-chickpea-radish-avocado
    salad-beans-cucumber-avocado salad-beans-cucumber-cabbage salad-beans-cucumber-spinach salad-beans-radish-celery salad-beans-radish-pepper salad-beans-radish-avocado
    salad-tofu-cucumber-avocado salad-tofu-cucumber-cabbage salad-tofu-cucumber-spinach salad-tofu-radish-celery salad-tofu-radish-pepper salad-tofu-radish-avocado
  `,
  salad4: `
    salad-tuna-radish-cabbage salad-tuna-radish-spinach salad-tuna-celery-pepper salad-tuna-celery-avocado salad-tuna-celery-cabbage salad-tuna-celery-spinach
    salad-roast-radish-cabbage salad-roast-radish-spinach salad-roast-celery-pepper salad-roast-celery-avocado salad-roast-celery-cabbage salad-roast-celery-spinach
    salad-feta-radish-cabbage salad-feta-radish-spinach salad-feta-celery-pepper salad-feta-celery-avocado salad-feta-celery-cabbage salad-feta-celery-spinach
    salad-chickpea-radish-cabbage salad-chickpea-radish-spinach salad-chickpea-celery-pepper salad-chickpea-celery-avocado salad-chickpea-celery-cabbage salad-chickpea-celery-spinach
    salad-beans-radish-cabbage salad-beans-radish-spinach salad-beans-celery-pepper salad-beans-celery-avocado salad-beans-celery-cabbage salad-beans-celery-spinach
    salad-tofu-radish-cabbage salad-tofu-radish-spinach salad-tofu-celery-pepper salad-tofu-celery-avocado salad-tofu-celery-cabbage salad-tofu-celery-spinach
  `,
  salad5: `
    salad-tuna-pepper-avocado salad-tuna-pepper-cabbage salad-tuna-pepper-spinach salad-tuna-avocado-cabbage salad-tuna-avocado-spinach salad-tuna-cabbage-spinach
    salad-roast-pepper-avocado salad-roast-pepper-cabbage salad-roast-pepper-spinach salad-roast-avocado-cabbage salad-roast-avocado-spinach salad-roast-cabbage-spinach
    salad-feta-pepper-avocado salad-feta-pepper-cabbage salad-feta-pepper-spinach salad-feta-avocado-cabbage salad-feta-avocado-spinach salad-feta-cabbage-spinach
    salad-chickpea-pepper-avocado salad-chickpea-pepper-cabbage salad-chickpea-pepper-spinach salad-chickpea-avocado-cabbage salad-chickpea-avocado-spinach salad-chickpea-cabbage-spinach
    salad-beans-pepper-avocado salad-beans-pepper-cabbage salad-beans-pepper-spinach salad-beans-avocado-cabbage salad-beans-avocado-spinach salad-beans-cabbage-spinach
    salad-tofu-pepper-avocado salad-tofu-pepper-cabbage salad-tofu-pepper-spinach salad-tofu-avocado-cabbage salad-tofu-avocado-spinach salad-tofu-cabbage-spinach
  `,
  porridge0: `
    - - porridge-buck-pear porridge-buck-blueberry porridge-buck-raspberry porridge-buck-strawberry
    porridge-millet-apple - porridge-millet-pear porridge-millet-blueberry porridge-millet-raspberry porridge-millet-strawberry
    - porridge-rice-banana porridge-rice-pear porridge-rice-blueberry porridge-rice-raspberry porridge-rice-strawberry
    porridge-oats-apple porridge-oats-banana porridge-oats-pear - porridge-oats-raspberry porridge-oats-strawberry
    porridge-quinoa-apple porridge-quinoa-banana porridge-quinoa-pear porridge-quinoa-blueberry porridge-quinoa-raspberry porridge-quinoa-strawberry
    porridge-semolina-apple porridge-semolina-banana porridge-semolina-pear porridge-semolina-blueberry porridge-semolina-raspberry porridge-semolina-strawberry
  `,
  porridge1: `
    - porridge-buck-cherry porridge-buck-peach porridge-buck-mango porridge-buck-apricot porridge-buck-plum
    - porridge-millet-cherry porridge-millet-peach porridge-millet-mango porridge-millet-apricot porridge-millet-plum
    - porridge-rice-cherry porridge-rice-peach porridge-rice-mango porridge-rice-apricot porridge-rice-plum
    - porridge-oats-cherry porridge-oats-peach porridge-oats-mango porridge-oats-apricot porridge-oats-plum
    - porridge-quinoa-cherry porridge-quinoa-peach porridge-quinoa-mango porridge-quinoa-apricot porridge-quinoa-plum
    - porridge-semolina-cherry porridge-semolina-peach porridge-semolina-mango porridge-semolina-apricot porridge-semolina-plum
  `,
  fruit0: `
    fruit-apple-cherry fruit-apple-peach fruit-apple-mango fruit-apple-apricot fruit-apple-plum fruit-apple-pineapple
    fruit-banana-cherry fruit-banana-peach fruit-banana-mango fruit-banana-apricot fruit-banana-plum fruit-banana-pineapple
    fruit-pear-cherry fruit-pear-peach fruit-pear-mango fruit-pear-apricot fruit-pear-plum fruit-pear-pineapple
    fruit-blueberry-cherry fruit-blueberry-peach fruit-blueberry-mango fruit-blueberry-apricot fruit-blueberry-plum fruit-blueberry-pineapple
    fruit-raspberry-cherry fruit-raspberry-peach fruit-raspberry-mango fruit-raspberry-apricot fruit-raspberry-plum fruit-raspberry-pineapple
    fruit-strawberry-cherry fruit-strawberry-peach fruit-strawberry-mango fruit-strawberry-apricot fruit-strawberry-plum fruit-strawberry-pineapple
  `,
  fruit1: `
    fruit-apple-blueberry fruit-apple-raspberry fruit-apple-strawberry - - -
    fruit-banana-blueberry fruit-banana-raspberry fruit-banana-strawberry - - -
    fruit-pear-blueberry fruit-pear-raspberry fruit-pear-strawberry - - -
    - - - fruit-cherry-apricot fruit-cherry-plum fruit-cherry-pineapple
    - - - fruit-peach-apricot fruit-peach-plum fruit-peach-pineapple
    - - - fruit-mango-apricot fruit-mango-plum fruit-mango-pineapple
  `,
  fruit2: `
    fruit-apple-kiwi fruit-banana-kiwi fruit-pear-kiwi fruit-blueberry-kiwi fruit-raspberry-kiwi fruit-strawberry-kiwi
    fruit-cherry-kiwi fruit-peach-kiwi fruit-mango-kiwi fruit-apricot-kiwi fruit-plum-kiwi fruit-pineapple-kiwi
    fruit-apple-orange fruit-banana-orange fruit-pear-orange fruit-blueberry-orange fruit-raspberry-orange fruit-strawberry-orange
    fruit-cherry-orange fruit-peach-orange fruit-mango-orange fruit-apricot-orange fruit-plum-orange fruit-pineapple-orange
    fruit-apple-banana fruit-apple-pear fruit-banana-pear fruit-blueberry-raspberry fruit-blueberry-strawberry fruit-raspberry-strawberry
    fruit-cherry-peach fruit-cherry-mango fruit-peach-mango fruit-apricot-plum fruit-apricot-pineapple fruit-plum-pineapple
  `,
  smoothie0: `
    smoothie-apple-cherry smoothie-apple-peach smoothie-apple-mango smoothie-apple-apricot smoothie-apple-plum smoothie-apple-pineapple
    smoothie-banana-cherry smoothie-banana-peach smoothie-banana-mango smoothie-banana-apricot smoothie-banana-plum smoothie-banana-pineapple
    smoothie-pear-cherry smoothie-pear-peach smoothie-pear-mango smoothie-pear-apricot smoothie-pear-plum smoothie-pear-pineapple
    smoothie-blueberry-cherry smoothie-blueberry-peach smoothie-blueberry-mango smoothie-blueberry-apricot smoothie-blueberry-plum smoothie-blueberry-pineapple
    smoothie-raspberry-cherry smoothie-raspberry-peach smoothie-raspberry-mango smoothie-raspberry-apricot smoothie-raspberry-plum smoothie-raspberry-pineapple
    smoothie-strawberry-cherry smoothie-strawberry-peach smoothie-strawberry-mango smoothie-strawberry-apricot smoothie-strawberry-plum smoothie-strawberry-pineapple
  `,
  smoothie1: `
    smoothie-apple-blueberry smoothie-apple-raspberry smoothie-apple-strawberry - - -
    smoothie-banana-blueberry smoothie-banana-raspberry smoothie-banana-strawberry - - -
    smoothie-pear-blueberry smoothie-pear-raspberry smoothie-pear-strawberry - - -
    - - - smoothie-cherry-apricot smoothie-cherry-plum smoothie-cherry-pineapple
    - - - smoothie-peach-apricot smoothie-peach-plum smoothie-peach-pineapple
    - - - smoothie-mango-apricot smoothie-mango-plum smoothie-mango-pineapple
  `,
  smoothie2: `
    smoothie-apple-kiwi smoothie-banana-kiwi smoothie-pear-kiwi smoothie-blueberry-kiwi smoothie-raspberry-kiwi smoothie-strawberry-kiwi
    smoothie-cherry-kiwi smoothie-peach-kiwi smoothie-mango-kiwi smoothie-apricot-kiwi smoothie-plum-kiwi smoothie-pineapple-kiwi
    smoothie-apple-orange smoothie-banana-orange smoothie-pear-orange smoothie-blueberry-orange smoothie-raspberry-orange smoothie-strawberry-orange
    smoothie-cherry-orange smoothie-peach-orange smoothie-mango-orange smoothie-apricot-orange smoothie-plum-orange smoothie-pineapple-orange
    smoothie-apple-banana smoothie-apple-pear smoothie-banana-pear smoothie-blueberry-raspberry smoothie-blueberry-strawberry smoothie-raspberry-strawberry
    smoothie-cherry-peach smoothie-cherry-mango smoothie-peach-mango smoothie-apricot-plum smoothie-apricot-pineapple smoothie-plum-pineapple
  `,
  last: `
    porridge-bulgur-apple porridge-bulgur-banana porridge-bulgur-pear porridge-bulgur-blueberry
    porridge-bulgur-raspberry porridge-bulgur-strawberry porridge-bulgur-cherry porridge-bulgur-peach
    porridge-bulgur-mango porridge-bulgur-apricot porridge-bulgur-plum -
    fruit-kiwi-orange smoothie-kiwi-orange - -
  `
})) {
  const ids=layout.trim().split(/\s+/);
  const size=Math.sqrt(ids.length);
  if (!Number.isInteger(size)) throw Error('Invalid photo grid '+sheet);
  ids.forEach((id,index)=>{
    if (id==='-') return;
    if (photoBook[id]) throw Error('Duplicate photo for '+id);
    photoBook[id]={sheet,index,size};
  });
}
