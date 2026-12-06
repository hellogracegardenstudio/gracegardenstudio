// Orinda Hillside Garden: the one place for photo paths, phase labels, and alt text.
//
// How to edit
//   "name"     Title shown above a viewpoint's three photos.
//   "show"     "main" puts the viewpoint in the main project section,
//              "more" puts it in the expandable gallery directly below.
//   "label"    Phase label shown under the photo.
//   "caption"  Optional. Replaces the label under the photo (used for reconstructed views).
//   "alt"      Description read aloud by screen readers.
//   "src"      Web copy of the photo, without the size and extension.
//   "source"   Original photo on disk, relative to the website folder.
//              The two in "retouched" are copies with the foreground shadow lifted,
//              made from the originals by 06_Tools/lift-shadows.swift.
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
    "src": "images/orinda-hillside-garden/panorama",
    "widths": [1086, 1629, 2172],
    "width": 2172,
    "height": 724,
    "source": "03_Site/project 1/Expanded garden slope between staircases.png",
    "alt": "Panorama of the completed hillside garden. Two timber staircases with wooden handrails and path lights run down either side of a mulched slope planted with ornamental grasses and young trees, with tall evergreens behind."
  },

  "photoWidths": [640, 960, 1280],
  "photoWidth": 1280,
  "photoHeight": 960,

  "viewpoints": [
    {
      "name": "From the top right",
      "show": "main",
      "photos": [
        {
          "label": "Before",
          "src": "images/orinda-hillside-garden/top-right-before",
          "source": "03_Site/project 1/retouched/top-right-before.jpg",
          "alt": "Before, from the top right of the yard. Weathered timber steps and a worn wooden handrail lead down a slope of dry grass and weeds."
        },
        {
          "label": "Phase 1",
          "src": "images/orinda-hillside-garden/top-right-phase-1",
          "source": "03_Site/project 1/1 top right/phase 1.JPG",
          "alt": "Phase 1, from the top right of the yard. Rebuilt timber and gravel steps with a new wooden handrail curve down a slope covered in bark mulch toward a small bench."
        },
        {
          "label": "Phase 2",
          "src": "images/orinda-hillside-garden/top-right-phase-2",
          "source": "03_Site/project 1/1 top right/phase 2.png",
          "alt": "Phase 2, from the top right of the yard. Ornamental grasses grow in rows across the mulched slope, and path lights line the timber steps."
        }
      ]
    },
    {
      "name": "From the top left",
      "show": "main",
      "photos": [
        {
          "label": "Before",
          "src": "images/orinda-hillside-garden/top-left-before",
          "source": "03_Site/project 1/retouched/top-left-before.jpg",
          "alt": "Before, from the top left of the yard. A steep slope of dry weeds drops to a wooden fence, with neighboring rooftops and golden hills beyond."
        },
        {
          "label": "Phase 1",
          "src": "images/orinda-hillside-garden/top-left-phase-1",
          "source": "03_Site/project 1/2 top left/phase 1.JPG",
          "alt": "Phase 1, from the top left of the yard. The slope is cleared and covered in bark mulch, with a concrete drainage channel running along the fence."
        },
        {
          "label": "Phase 2",
          "src": "images/orinda-hillside-garden/top-left-phase-2",
          "source": "03_Site/project 1/2 top left/phase 2.png",
          "alt": "Phase 2, from the top left of the yard. A new flight of timber and gravel steps with a wooden handrail and path lights runs down beside the fence, with young citrus trees planted alongside."
        }
      ]
    },
    {
      "name": "From the middle right",
      "show": "main",
      "photos": [
        {
          "label": "Before",
          "src": "images/orinda-hillside-garden/middle-right-before",
          "source": "03_Site/project 1/3 middle right/before.JPG",
          "alt": "Before, looking up from the middle of the right-hand steps. Old timber steps climb a steep slope of dry grass toward a wooden fence."
        },
        {
          "label": "Phase 1",
          "src": "images/orinda-hillside-garden/middle-right-phase-1",
          "source": "03_Site/project 1/3 middle right/phase 1.JPG",
          "alt": "Phase 1, looking up from the middle of the right-hand steps. The timber steps are reset with gravel treads and a new handrail, and the slope is covered in bark mulch."
        },
        {
          "label": "Phase 2",
          "src": "images/orinda-hillside-garden/middle-right-phase-2",
          "source": "03_Site/project 1/3 middle right/pahse 2.png",
          "alt": "Phase 2, looking up from the middle of the right-hand steps. Clumps of ornamental grass cover the mulched slope beside the timber steps, with a path light at the edge."
        }
      ]
    },
    {
      "name": "From the bottom right",
      "show": "more",
      "photos": [
        {
          "label": "Before",
          "src": "images/orinda-hillside-garden/bottom-right-before",
          "source": "03_Site/project 1/4 bottom right/before.JPG",
          "alt": "Before, looking up from the bottom right of the yard. A steep hillside of dry grass rises under bright sun, with trees on either side and a fence along the top."
        },
        {
          "label": "Phase 1",
          "src": "images/orinda-hillside-garden/bottom-right-phase-1",
          "source": "03_Site/project 1/4 bottom right/phase 1.JPG",
          "alt": "Phase 1, looking up from the bottom right of the yard. Timber and gravel steps with a wooden handrail wind up the mulched hillside from a small bench on a gravel landing."
        },
        {
          "label": "Phase 2",
          "src": "images/orinda-hillside-garden/bottom-right-phase-2",
          "source": "03_Site/project 1/4 bottom right/phase 2.png",
          "alt": "Phase 2, looking up from the bottom right of the yard. Ornamental grasses fill the mulched hillside beside the timber steps, with path lights along the route."
        }
      ]
    },
    {
      "name": "From the bottom left",
      "show": "more",
      "photos": [
        {
          "label": "Before",
          "caption": "Before · Reconstructed from site photos.",
          "src": "images/orinda-hillside-garden/bottom-left-before",
          "source": "03_Site/project 1/5 bottom left/before.png",
          "alt": "Before, a reconstructed view from the bottom left of the yard. A steep slope of dry weeds and seed heads rises to a wooden fence."
        },
        {
          "label": "Phase 1",
          "src": "images/orinda-hillside-garden/bottom-left-phase-1",
          "source": "03_Site/project 1/5 bottom left/phase 1.JPG",
          "alt": "Phase 1, from the bottom left of the yard. The slope is cleared and covered in bark mulch below the wooden fence."
        },
        {
          "label": "Phase 2",
          "src": "images/orinda-hillside-garden/bottom-left-phase-2",
          "source": "03_Site/project 1/5 bottom left/phase 2.png",
          "alt": "Phase 2, from the bottom left of the yard. A new flight of timber and gravel steps with a handrail and path lights climbs the slope, with young citrus trees and grasses planted on both sides."
        }
      ]
    }
  ]
};
