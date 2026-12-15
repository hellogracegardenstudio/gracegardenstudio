// Growing with Orinda: the one place for the project's photo paths, labels and
// alt text, in English and Chinese. (The film is written directly in each page,
// index.html and zh/index.html.)
//
// How to edit
//   "label"    Caption shown under a photo.
//   "alt"      Description read aloud by screen readers.
//   "..._zh"   The same text in Chinese, shown on the Chinese page (zh/).
//              Every "label" and "alt" has one. When you change the English,
//              change the line under it too. If it is missing, the Chinese page
//              shows the English instead.
//   "src"      Web copy of the photo, without the size and extension.
//   "source"   Original on disk, relative to the website folder.
//
// After changing a "source" or swapping a photo, rebuild the web copies:
//   swift "06_Tools/build-images.swift"
//
// Keep everything after the "=" as plain JSON (double quotes, no trailing commas).
// Comments are only allowed on their own lines, like these.
window.GGS_PROJECT = {
  "title": "Growing with Orinda",
  "title_zh": "与奥林达一起生长",

  "photoWidths": [640, 960, 1280],
  "photoWidth": 1280,
  "photoHeight": 960,

  "views": [
    {
      "label": "Before",
      "label_zh": "改造前",
      "src": "images/growing-with-orinda/before",
      "source": "03_Site/growing-with-orinda/orinda-before.webp",
      "alt": "Before: weathered timber steps and an old wooden handrail lead down a slope of dry grass and weeds, toward a concrete curb and dark evergreens.",
      "alt_zh": "改造前：风化的木台阶和旧木扶手，沿着长满枯草和杂草的斜坡向下，通向一道混凝土路沿和深色的常绿树。"
    },
    {
      "label": "Timber steps",
      "label_zh": "木台阶",
      "src": "images/growing-with-orinda/timber-steps",
      "source": "03_Site/growing-with-orinda/orinda-timber-steps.webp",
      "alt": "Timber steps: new timber and gravel steps with a wooden handrail curve down a slope of fresh bark mulch toward a small bench beneath tall evergreens.",
      "alt_zh": "木台阶：新的木边碎石台阶配上木扶手，沿着刚铺好树皮的斜坡蜿蜒而下，通向高大常绿树下的一张小长椅。"
    },
    {
      "label": "New planting",
      "label_zh": "新种植",
      "src": "images/growing-with-orinda/new-planting",
      "source": "03_Site/growing-with-orinda/orinda-new-planting.webp",
      "alt": "New planting: young clumps of Lomandra fill the mulched slope beside the timber steps, with solar path lights along the way and a bench at the bottom.",
      "alt_zh": "新种植：一丛丛年轻的澳洲麦冬（Lomandra）种满木台阶旁铺着树皮的斜坡，沿途立着太阳能步道灯，坡底有一张长椅。"
    }
  ],

  "slope": {
    "widths": [1024, 1536, 2048],
    "current": {
      "src": "images/growing-with-orinda/slope-current",
      "source": "03_Site/growing-with-orinda/orinda-panorama-current.png",
      "width": 2048,
      "height": 682,
      "alt": "The slope today: two timber stairways with wooden handrails and path lights frame a mulched slope planted with young Lomandra and small trees, with a path along the fence and tall evergreens behind.",
      "alt_zh": "现在的山坡：两道配有木扶手和步道灯的木台阶，夹着一片铺了树皮的斜坡，坡上种着年轻的澳洲麦冬和小树；围栏边有一条小路，后面是高大的常绿树。"
    },
    "mature": {
      "src": "images/growing-with-orinda/slope-mature",
      "source": "03_Site/growing-with-orinda/orinda-panorama-mature.png",
      "width": 2048,
      "height": 683,
      "alt": "Garden visualization, an illustration of how the same slope could look as it matures: citrus and leafy trees fill out along both timber stairways, and the Lomandra grows into full drifts.",
      "alt_zh": "花园效果示意：同一片山坡在植物长成后可能的样子。柑橘树和其他树木沿两道木台阶长得枝叶繁茂，澳洲麦冬也长成了一片片。"
    }
  }
};
