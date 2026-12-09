import { useState, useEffect } from "react";

export default function Photo({ src, alt = "", className = "", fallback = "🍽" }) {
    const [loaded, setLoaded] = useState(false);
    const [failed, setFailed] = useState(!src);

    // при смене картинки (например, переключили категорию) сбрасываем состояние
    useEffect(() => {
        setLoaded(false);
        setFailed(!src);
    }, [src]);

    return (
        <div className={`relative h-full w-full overflow-hidden bg-[#1c1516] ${className}`}>
            {/* пока фото грузится — мерцающая заглушка */}
            {!loaded && !failed && (
                <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-[#2a1d12] via-[#3a2815] to-[#2a1d12]" />
            )}

            {/* фото не нашлось — показываем эмодзи */}
            {failed && (
                <div className="absolute inset-0 grid place-items-center text-5xl opacity-70">{fallback}</div>
            )}

            {!failed && (
                <img
                    src={src}
                    alt={alt}
                    loading="lazy"
                    decoding="async"
                    onLoad={() => setLoaded(true)}
                    onError={() => setFailed(true)}
                    className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${loaded ? "opacity-100" : "opacity-0"}`}
                />
            )}
        </div>
    );
}