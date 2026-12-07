"""Generate the original 4x4 transparent terminal robot sprite sheet (Pillow)."""
from pathlib import Path
from PIL import Image, ImageDraw

SIZE = 64
OUT = Path(__file__).resolve().parents[1] / 'public' / 'terminal-robot-sprites.png'
INK = '#143257'
EDGE = '#2764a0'
BLUE = '#4aa6df'
LIGHT = '#8bd9f2'
WHITE = '#d5f5ff'
SCREEN = '#102d50'
GLOW = '#91f6ef'

def frame(row, col):
    im = Image.new('RGBA', (SIZE, SIZE))
    d = ImageDraw.Draw(im)
    # Feet and little articulated arms keep the silhouette friendly.
    d.rectangle((22, 53, 27, 57), fill=INK)
    d.rectangle((37, 53, 42, 57), fill=INK)
    d.rectangle((19, 56, 27, 59), fill=EDGE)
    d.rectangle((37, 56, 45, 59), fill=EDGE)
    d.polygon([(19,40),(14,40),(14,43),(11,43),(11,49),(15,51),(19,48)], fill=INK)
    d.rectangle((13,44,17,48), fill=BLUE)
    if row == 1:
        # Waving hand tilts side to side without changing the body anchor.
        x = [48, 51, 53, 50][col]
        d.line([(45,44),(49,41),(x,34)], fill=INK, width=5)
        d.line([(45,44),(49,41),(x,34)], fill=BLUE, width=3)
        d.rectangle((x-2,29,x+2,34), fill=INK)
        d.rectangle((x-1,30,x+1,33), fill=LIGHT)
    else:
        d.polygon([(45,40),(50,40),(50,43),(53,43),(53,49),(49,51),(45,48)], fill=INK)
        d.rectangle((47,44,51,48), fill=BLUE)
    # Compact blue body.
    d.polygon([(21,36),(43,36),(47,40),(47,50),(43,55),(21,55),(17,50),(17,40)], fill=INK)
    d.polygon([(22,38),(42,38),(45,41),(45,49),(42,52),(22,52),(19,49),(19,41)], fill=BLUE)
    d.rectangle((23,39,40,40), fill=LIGHT)
    d.rectangle((29,46,35,48), fill=EDGE)
    d.rectangle((31,46,33,47), fill=GLOW)
    # Pixel-stepped cloud head, dark outline with an icy top highlight.
    outline = [(10,19),(13,19),(13,14),(17,14),(17,10),(23,10),(23,7),(32,7),(32,9),(39,9),(39,12),(45,12),(45,16),(50,16),(50,20),(53,20),(53,32),(50,32),(50,36),(46,36),(46,39),(17,39),(17,37),(13,37),(13,34),(10,34)]
    d.polygon(outline, fill=INK)
    inner = [(12,20),(15,20),(15,15),(19,15),(19,11),(25,11),(25,9),(31,9),(31,11),(38,11),(38,13),(43,13),(43,17),(48,17),(48,21),(51,21),(51,31),(48,31),(48,34),(45,34),(45,37),(18,37),(18,35),(15,35),(15,32),(12,32)]
    d.polygon(inner, fill=BLUE)
    d.line([(16,20),(16,16),(20,16),(20,13),(26,13),(26,11),(31,11)], fill=LIGHT, width=2)
    d.rectangle((18,19,46,34), fill=INK)
    d.rectangle((20,21,44,32), fill=SCREEN)
    # Eyes blink on idle frame 2; reply alternates mouth shape.
    if row == 0 and col == 2:
        d.rectangle((24,25,28,26), fill=GLOW)
        d.rectangle((36,25,40,26), fill=GLOW)
    else:
        d.rectangle((24,23,27,27), fill=GLOW)
        d.rectangle((37,23,40,27), fill=GLOW)
        d.point((25,23), fill=WHITE)
        d.point((38,23), fill=WHITE)
    if row == 2:
        # Terminal prompt cycles >, >_, >, >_.
        d.line([(28,28),(30,29),(28,30)], fill=GLOW, width=1)
        if col % 2: d.line([(32,30),(35,30)], fill=GLOW, width=1)
    elif row == 3 and col % 2:
        d.rectangle((30,28,34,30), fill=GLOW)
        d.point((32,29), fill=SCREEN)
    else:
        d.line([(29,29),(30,30),(34,30),(35,29)], fill=GLOW, width=1)
    return im

def main():
    sheet = Image.new('RGBA', (SIZE * 4, SIZE * 4))
    for row in range(4):
        for col in range(4):
            sheet.paste(frame(row, col), (col * SIZE, row * SIZE))
    OUT.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(OUT)
    print(f'{OUT}: {sheet.size}, {sheet.mode}')

if __name__ == '__main__':
    main()
