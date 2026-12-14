// Orinda Hillside Garden: the one place for photo paths, phase labels, and alt text,
// in English and Chinese.
//
// How to edit
//   "name"     Title shown above a viewpoint's three photos.
//   "show"     "main" puts the viewpoint in the main project section,
//              "more" puts it in the expandable gallery directly below.
//   "label"    Phase label shown under the photo.
//   "caption"  Optional. Replaces the label under the photo (used for reconstructed views).
//   "alt"      Description read aloud by screen readers.
//   "..._zh"   The same text in Chinese, shown on the Chinese page (zh/).
//              Every "name", "label", "caption" and "alt" has one. When you change
//              the English, change the line under it too. If it is missing,
//              the Chinese page shows the English instead.
//   "src"      Web copy of the photo, without the size and extension.
//   "source"   Original photo on disk, relative to the website folder.
//              The Before photos of the top right and top left have the foreground
//              shadow lifted (made by 06_Tools/lift-shadows.swift); the camera
//              originals are in each folder's "archive".
//
// After changing a "source" or swapping a photo, rebuild the web copies:
//   swift "06_Tools/build-images.swift"
//
// Keep everything after the "=" as plain JSON (double quotes, no trailing commas).
// Comments are only allowed on their own lines, like these.
window.GGS_PROJECT = {
  "title": "Orinda Hillside Garden",

  "panorama": {
    "label": "Completed Panorama",
    "label_zh": "完工全景",
    "src": "images/orinda-hillside-garden/panorama",
    "widths": [1086, 1629, 2172],
    "width": 2172,
    "height": 724,
    "source": "03_Site/project 1/Expanded garden slope between staircases.png",
    "alt": "Panorama of the completed hillside garden. Two timber staircases with wooden handrails and path lights run down either side of a mulched slope planted with ornamental grasses and young trees, with tall evergreens behind.",
    "alt_zh": "完工后的山坡花园全景。两道木台阶配有木扶手和步道灯，沿斜坡两侧向下延伸；中间的坡面铺着树皮，种着观赏草和小树，后方是高大的常绿树。"
  },

  "photoWidths": [640, 960, 1280],
  "photoWidth": 1280,
  "photoHeight": 960,

  "viewpoints": [
    {
      "name": "From the top right",
      "name_zh": "从坡顶右侧看",
      "show": "main",
      "photos": [
        {
          "label": "Before",
          "label_zh": "改造前",
          "src": "images/orinda-hillside-garden/top-right-before",
          "source": "03_Site/project 1/1 top right/before.jpg",
          "alt": "Before, from the top right of the yard. Weathered timber steps and a worn wooden handrail lead down a slope of dry grass and weeds.",
          "alt_zh": "改造前，从院子坡顶右侧看。风化的木台阶和磨损的木扶手，沿着长满枯草和杂草的斜坡向下。"
        },
        {
          "label": "Phase 1",
          "label_zh": "第一阶段",
          "src": "images/orinda-hillside-garden/top-right-phase-1",
          "source": "03_Site/project 1/1 top right/phase 1.JPG",
          "alt": "Phase 1, from the top right of the yard. Rebuilt timber and gravel steps with a new wooden handrail curve down a slope covered in bark mulch toward a small bench.",
          "alt_zh": "第一阶段，从院子坡顶右侧看。重建的木边碎石台阶配上新的木扶手，沿着铺了树皮的斜坡蜿蜒而下，通向一张小长椅。"
        },
        {
          "label": "Phase 2",
          "label_zh": "第二阶段",
          "src": "images/orinda-hillside-garden/top-right-phase-2",
          "source": "03_Site/project 1/1 top right/phase 2.png",
          "alt": "Phase 2, from the top right of the yard. Ornamental grasses grow in rows across the mulched slope, and path lights line the timber steps.",
          "alt_zh": "第二阶段，从院子坡顶右侧看。观赏草成排生长在铺了树皮的斜坡上，木台阶沿途装有步道灯。"
        }
      ]
    },
    {
      "name": "From the top left",
      "name_zh": "从坡顶左侧看",
      "show": "main",
      "photos": [
        {
          "label": "Before",
          "label_zh": "改造前",
          "src": "images/orinda-hillside-garden/top-left-before",
          "source": "03_Site/project 1/2 top left/before.jpg",
          "alt": "Before, from the top left of the yard. A steep slope of dry weeds drops to a wooden fence, with neighboring rooftops and golden hills beyond.",
          "alt_zh": "改造前，从院子坡顶左侧看。长满枯草的陡坡一直向下延伸到木围栏，远处是邻居的屋顶和金黄色的山丘。"
        },
        {
          "label": "Phase 1",
          "label_zh": "第一阶段",
          "src": "images/orinda-hillside-garden/top-left-phase-1",
          "source": "03_Site/project 1/2 top left/phase 1.JPG",
          "alt": "Phase 1, from the top left of the yard. The slope is cleared and covered in bark mulch, with a concrete drainage channel running along the fence.",
          "alt_zh": "第一阶段，从院子坡顶左侧看。斜坡已经清理干净并铺上树皮，一条混凝土排水沟沿着围栏延伸。"
        },
        {
          "label": "Phase 2",
          "label_zh": "第二阶段",
          "src": "images/orinda-hillside-garden/top-left-phase-2",
          "source": "03_Site/project 1/2 top left/phase 2.png",
          "alt": "Phase 2, from the top left of the yard. A new flight of timber and gravel steps with a wooden handrail and path lights runs down beside the fence, with young citrus trees planted alongside.",
          "alt_zh": "第二阶段，从院子坡顶左侧看。一段新的木边碎石台阶配有木扶手和步道灯，沿着围栏向下，旁边种着柑橘树苗。"
        }
      ]
    },
    {
      "name": "From the middle right",
      "name_zh": "从右侧台阶中段看",
      "show": "main",
      "photos": [
        {
          "label": "Before",
          "label_zh": "改造前",
          "src": "images/orinda-hillside-garden/middle-right-before",
          "source": "03_Site/project 1/3 middle right/before.JPG",
          "alt": "Before, looking up from the middle of the right-hand steps. Old timber steps climb a steep slope of dry grass toward a wooden fence.",
          "alt_zh": "改造前，从右侧台阶中段向上看。旧木台阶沿着长满枯草的陡坡向上，通向木围栏。"
        },
        {
          "label": "Phase 1",
          "label_zh": "第一阶段",
          "src": "images/orinda-hillside-garden/middle-right-phase-1",
          "source": "03_Site/project 1/3 middle right/phase 1.JPG",
          "alt": "Phase 1, looking up from the middle of the right-hand steps. The timber steps are reset with gravel treads and a new handrail, and the slope is covered in bark mulch.",
          "alt_zh": "第一阶段，从右侧台阶中段向上看。木台阶重新铺设，踏面填上碎石，装了新扶手，斜坡铺上了树皮。"
        },
        {
          "label": "Phase 2",
          "label_zh": "第二阶段",
          "src": "images/orinda-hillside-garden/middle-right-phase-2",
          "source": "03_Site/project 1/3 middle right/phase 2.png",
          "alt": "Phase 2, looking up from the middle of the right-hand steps. Clumps of ornamental grass cover the mulched slope beside the timber steps, with a path light at the edge.",
          "alt_zh": "第二阶段，从右侧台阶中段向上看。一丛丛观赏草铺满木台阶旁的树皮斜坡，台阶边立着一盏步道灯。"
        }
      ]
    },
    {
      "name": "From the bottom right",
      "name_zh": "从坡底右侧看",
      "show": "more",
      "photos": [
        {
          "label": "Before",
          "label_zh": "改造前",
          "src": "images/orinda-hillside-garden/bottom-right-before",
          "source": "03_Site/project 1/4 bottom right/before.JPG",
          "alt": "Before, looking up from the bottom right of the yard. A steep hillside of dry grass rises under bright sun, with trees on either side and a fence along the top.",
          "alt_zh": "改造前，从院子坡底右侧向上看。强烈的阳光下，长满枯草的陡坡向上延伸，两侧是树木，坡顶有一道围栏。"
        },
        {
          "label": "Phase 1",
          "label_zh": "第一阶段",
          "src": "images/orinda-hillside-garden/bottom-right-phase-1",
          "source": "03_Site/project 1/4 bottom right/phase 1.JPG",
          "alt": "Phase 1, looking up from the bottom right of the yard. Timber and gravel steps with a wooden handrail wind up the mulched hillside from a small bench on a gravel landing.",
          "alt_zh": "第一阶段，从院子坡底右侧向上看。木边碎石台阶配有木扶手，从碎石平台上的小长椅旁出发，沿着铺了树皮的山坡蜿蜒而上。"
        },
        {
          "label": "Phase 2",
          "label_zh": "第二阶段",
          "src": "images/orinda-hillside-garden/bottom-right-phase-2",
          "source": "03_Site/project 1/4 bottom right/phase 2.png",
          "alt": "Phase 2, looking up from the bottom right of the yard. Ornamental grasses fill the mulched hillside beside the timber steps, with path lights along the route.",
          "alt_zh": "第二阶段，从院子坡底右侧向上看。木台阶旁铺了树皮的山坡上长满观赏草，沿途装有步道灯。"
        }
      ]
    },
    {
      "name": "From the bottom left",
      "name_zh": "从坡底左侧看",
      "show": "more",
      "photos": [
        {
          "label": "Before",
          "label_zh": "改造前",
          "caption": "Before · Reconstructed from site photos.",
          "caption_zh": "改造前 · 根据现场照片还原。",
          "src": "images/orinda-hillside-garden/bottom-left-before",
          "source": "03_Site/project 1/5 bottom left/before.png",
          "alt": "Before, a reconstructed view from the bottom left of the yard. A steep slope of dry weeds and seed heads rises to a wooden fence.",
          "alt_zh": "改造前，从院子坡底左侧看的还原图。长满枯草和草穗的陡坡向上延伸到木围栏。"
        },
        {
          "label": "Phase 1",
          "label_zh": "第一阶段",
          "src": "images/orinda-hillside-garden/bottom-left-phase-1",
          "source": "03_Site/project 1/5 bottom left/phase 1.JPG",
          "alt": "Phase 1, from the bottom left of the yard. The slope is cleared and covered in bark mulch below the wooden fence.",
          "alt_zh": "第一阶段，从院子坡底左侧看。木围栏下方的斜坡已经清理干净，铺上了树皮。"
        },
        {
          "label": "Phase 2",
          "label_zh": "第二阶段",
          "src": "images/orinda-hillside-garden/bottom-left-phase-2",
          "source": "03_Site/project 1/5 bottom left/phase 2.png",
          "alt": "Phase 2, from the bottom left of the yard. A new flight of timber and gravel steps with a handrail and path lights climbs the slope, with young citrus trees and grasses planted on both sides.",
          "alt_zh": "第二阶段，从院子坡底左侧看。一段新的木边碎石台阶配有扶手和步道灯，沿坡而上，两侧种着柑橘树苗和观赏草。"
        }
      ]
    }
  ]
};
