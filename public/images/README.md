# Home hero image

`library-of-alexandria-wide-dither.webp` is a Bayer 8×8 ordered-dither rendering
of the public-domain engraving *The Great Library of Alexandria*, after O. Von
Corven (19th century), from Wikimedia Commons:

https://commons.wikimedia.org/wiki/File:Ancientlibraryalex.jpg

The source is public domain. The derivative crops the lower two thirds of the
engraving to 16:9, samples a 420×243 grid, and dithers each cell to a muted
seven-step umber ramp (`#0b0b0c`, `#1b0d09`, `#341410`, `#542016`, `#73291b`,
`#8f3a26`, `#b0603f`) under a 1.5 luminance gamma, scaled 4× for 1680×972.
Regenerate it by applying the eight-row Bayer matrix to the source luminance
with that ramp.
