# Home hero image

`library-of-alexandria-source.webp` is the public-domain engraving *The Great
Library of Alexandria*, after O. Von Corven (19th century), from Wikimedia
Commons, resized to 1680 px wide:

https://commons.wikimedia.org/wiki/File:Ancientlibraryalex.jpg

The hero dithers it at runtime with `dither-kit`'s `DitherImage`, which paints
the engraving's own pixels through an ordered-dither matrix on a canvas, so the
texture tracks the artwork and the container size. Warmth comes from a CSS
filter on the canvas, not from the file.
