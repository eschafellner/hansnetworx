#!/usr/bin/env python3
"""Rebuild the PWA's generic pixel network device, using only the game palette.
Python standard library only; PNGs are nearest-neighbour scaled from a 32px grid.
"""
from pathlib import Path
import re
import struct
import zlib

ROOT = Path(__file__).resolve().parents[1]
palette = dict(re.findall(r"(\w+):\s*'(#[0-9a-fA-F]{6})'", (ROOT / 'js/palette.js').read_text()))

def rgb(name):
    value = palette[name]
    return tuple(int(value[i:i + 2], 16) for i in (1, 3, 5))

pixels = [[rgb('ink') for _ in range(32)] for _ in range(32)]

def rect(x, y, width, height, color):
    for row in range(y, y + height):
        for col in range(x, x + width):
            pixels[row][col] = rgb(color)

# A fictional switch with three ports and a loose network cable. No real logo.
rect(7, 8, 18, 14, 'cream')
rect(8, 9, 16, 3, 'orange')
rect(9, 14, 4, 5, 'ink')
rect(14, 14, 4, 5, 'ink')
rect(19, 14, 4, 5, 'ink')
rect(10, 14, 2, 2, 'orange')
rect(15, 14, 2, 2, 'orange')
rect(20, 14, 2, 2, 'orange')
rect(15, 18, 2, 7, 'orange')
rect(16, 24, 8, 2, 'orange')
rect(22, 21, 2, 4, 'orange')


def chunk(kind, data):
    return struct.pack('>I', len(data)) + kind + data + struct.pack('>I', zlib.crc32(kind + data) & 0xffffffff)


def png(size):
    rows = bytearray()
    for y in range(size):
        rows.append(0)  # PNG filter: none.
        for x in range(size):
            rows.extend(pixels[y * 32 // size][x * 32 // size])
    return (b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', size, size, 8, 2, 0, 0, 0))
            + chunk(b'IDAT', zlib.compress(bytes(rows), 9)) + chunk(b'IEND', b''))

out = ROOT / 'assets/icons'
out.mkdir(parents=True, exist_ok=True)
for size in (72, 96, 128, 144, 152, 180, 192, 384, 512):
    (out / f'icon-{size}.png').write_bytes(png(size))
print('Generated 9 palette-only pixel icons in assets/icons/')
