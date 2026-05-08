/**
 * Compresses an image File using a canvas before upload.
 * @param {File} file - The original image file
 * @param {number} maxWidth - Max width in px (default 1200)
 * @param {number} quality - JPEG quality 0–1 (default 0.75)
 * @returns {Promise<File>} Compressed File object
 */
export async function compressImage(file, maxWidth = 1200, quality = 0.75) {
    return new Promise((resolve) => {
        const img = new Image();
        const url = URL.createObjectURL(file);
        img.onload = () => {
            URL.revokeObjectURL(url);
            const scale = img.width > maxWidth ? maxWidth / img.width : 1;
            const canvas = document.createElement("canvas");
            canvas.width = Math.round(img.width * scale);
            canvas.height = Math.round(img.height * scale);
            const ctx = canvas.getContext("2d");
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            canvas.toBlob(
                (blob) => {
                    const compressed = new File([blob], file.name, { type: "image/jpeg", lastModified: Date.now() });
                    resolve(compressed);
                },
                "image/jpeg",
                quality
            );
        };
        img.src = url;
    });
}