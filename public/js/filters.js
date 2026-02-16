/**
 * Instagram-style Filters
 * Each filter is a preset combination of CSS filters and adjustments
 */

const FILTERS = {
    normal: {
        name: 'Normal',
        css: '',
        adjustments: {}
    },
    clarendon: {
        name: 'Clarendon',
        css: 'contrast(1.2) saturate(1.35)',
        adjustments: { brightness: 110, contrast: 120, saturation: 135 }
    },
    gingham: {
        name: 'Gingham',
        css: 'brightness(1.05) hue-rotate(-10deg)',
        adjustments: { brightness: 105, hue: -10 }
    },
    moon: {
        name: 'Moon',
        css: 'grayscale(1) contrast(1.1) brightness(1.1)',
        adjustments: { brightness: 110, contrast: 110, saturation: 0 }
    },
    lark: {
        name: 'Lark',
        css: 'contrast(0.9) saturate(1.1) brightness(1.1)',
        adjustments: { brightness: 110, contrast: 90, saturation: 110 }
    },
    reyes: {
        name: 'Reyes',
        css: 'sepia(0.22) brightness(1.1) contrast(0.85) saturate(0.75)',
        adjustments: { brightness: 110, contrast: 85, saturation: 75 }
    },
    juno: {
        name: 'Juno',
        css: 'contrast(1.2) brightness(1.1) saturate(1.4)',
        adjustments: { brightness: 110, contrast: 120, saturation: 140 }
    },
    slumber: {
        name: 'Slumber',
        css: 'saturate(0.66) brightness(1.05)',
        adjustments: { brightness: 105, saturation: 66 }
    },
    crema: {
        name: 'Crema',
        css: 'sepia(0.5) contrast(1.25) brightness(1.15) saturate(0.9)',
        adjustments: { brightness: 115, contrast: 125, saturation: 90 }
    },
    ludwig: {
        name: 'Ludwig',
        css: 'brightness(1.05) saturate(2)',
        adjustments: { brightness: 105, saturation: 200 }
    },
    aden: {
        name: 'Aden',
        css: 'hue-rotate(-20deg) contrast(0.9) saturate(0.85) brightness(1.2)',
        adjustments: { brightness: 120, contrast: 90, saturation: 85, hue: -20 }
    },
    perpetua: {
        name: 'Perpetua',
        css: 'contrast(1.1) brightness(1.05) saturate(1.1)',
        adjustments: { brightness: 105, contrast: 110, saturation: 110 }
    },
    amaro: {
        name: 'Amaro',
        css: 'hue-rotate(-10deg) contrast(0.9) brightness(1.1) saturate(1.5)',
        adjustments: { brightness: 110, contrast: 90, saturation: 150, hue: -10 }
    },
    mayfair: {
        name: 'Mayfair',
        css: 'contrast(1.1) saturate(1.1)',
        adjustments: { contrast: 110, saturation: 110 }
    },
    rise: {
        name: 'Rise',
        css: 'brightness(1.05) sepia(0.2) contrast(0.9) saturate(0.9)',
        adjustments: { brightness: 105, contrast: 90, saturation: 90 }
    },
    hudson: {
        name: 'Hudson',
        css: 'brightness(1.2) contrast(0.9) saturate(1.1)',
        adjustments: { brightness: 120, contrast: 90, saturation: 110 }
    },
    valencia: {
        name: 'Valencia',
        css: 'contrast(1.08) brightness(1.08) sepia(0.08)',
        adjustments: { brightness: 108, contrast: 108 }
    },
    xpro2: {
        name: 'X-Pro II',
        css: 'sepia(0.3) contrast(1.3) brightness(0.8) saturate(1.2)',
        adjustments: { brightness: 80, contrast: 130, saturation: 120 }
    },
    sierra: {
        name: 'Sierra',
        css: 'contrast(0.9) brightness(1.1) sepia(0.25)',
        adjustments: { brightness: 110, contrast: 90 }
    },
    willow: {
        name: 'Willow',
        css: 'grayscale(0.5) contrast(0.95) brightness(0.9)',
        adjustments: { brightness: 90, contrast: 95, saturation: 50 }
    },
    lofi: {
        name: 'Lo-Fi',
        css: 'contrast(1.5) saturate(1.1)',
        adjustments: { contrast: 150, saturation: 110 }
    },
    inkwell: {
        name: 'Inkwell',
        css: 'grayscale(1) contrast(1.1) brightness(1.1)',
        adjustments: { brightness: 110, contrast: 110, saturation: 0 }
    },
    nashville: {
        name: 'Nashville',
        css: 'sepia(0.2) contrast(1.2) brightness(1.05) saturate(1.2)',
        adjustments: { brightness: 105, contrast: 120, saturation: 120 }
    }
};

/**
 * Apply filter to canvas
 */
function applyFilter(canvas, filterName) {
    const ctx = canvas.getContext('2d');
    const filter = FILTERS[filterName];
    
    if (!filter) return;

    // Apply CSS filter
    ctx.filter = filter.css || 'none';
    
    // Redraw image with filter
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    ctx.putImageData(imageData, 0, 0);
}

/**
 * Get all filter names
 */
function getFilterNames() {
    return Object.keys(FILTERS);
}

/**
 * Get filter by name
 */
function getFilter(name) {
    return FILTERS[name];
}
