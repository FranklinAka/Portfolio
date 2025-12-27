    document.addEventListener('DOMContentLoaded', function() {
      new FinisherHeader({
        "count": 8,
        "size": {
          "min": 500,
          "max": 1800,
          "pulse": 0.5
        },
        "speed": {
          "x": { "min": 0, "max": 0.3 },
          "y": { "min": 0, "max": 0.2 }
        },
        "colors": {
          "background": "#181b41",
          "particles": ["#1a4751", "#3d181a", "#3d3713"]
        },
        "blending": "screen",
        "opacity": {
          "center": 0.4,
          "edge": 0.1
        },
        "skew": 0,
        "shapes": ["c", "s", "t"]
      });
    });