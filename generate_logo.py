#!/usr/bin/env python3
"""
Generate FlyDoha logo in Material Blue (#1976D2)
Same style as the original burgundy logo but in blue
"""

from PIL import Image, ImageDraw, ImageFont
import math
import os

# Colors
BLUE = (25, 118, 210)  # #1976D2
WHITE = (255, 255, 255)
TRANSPARENT = (0, 0, 0, 0)

def create_logo(size=512):
    """Create the FlyDoha logo"""
    # Create image with alpha channel
    img = Image.new('RGBA', (size, size), TRANSPARENT)
    draw = ImageDraw.Draw(img)
    
    center = size // 2
    outer_radius = size // 2 - 2
    inner_radius = int(outer_radius * 0.86)
    
    # Draw outer blue circle
    draw.ellipse(
        [center - outer_radius, center - outer_radius,
         center + outer_radius, center + outer_radius],
        fill=BLUE + (255,)
    )
    
    # Draw inner white circle
    draw.ellipse(
        [center - inner_radius, center - inner_radius,
         center + inner_radius, center + inner_radius],
        fill=WHITE + (255,)
    )
    
    # Draw airplane tail fin - stylized triangular shape
    scale = size / 512
    
    # Main tail fin body
    tail_points = [
        (int(200 * scale), int(90 * scale)),   # Top left
        (int(310 * scale), int(90 * scale)),   # Top right
        (int(355 * scale), int(170 * scale)),  # Right corner
        (int(340 * scale), int(210 * scale)),  # Lower right curve
        (int(285 * scale), int(210 * scale)),  # Bottom right
        (int(250 * scale), int(145 * scale)),  # Inner notch
        (int(210 * scale), int(145 * scale)),  # Inner notch left
    ]
    draw.polygon(tail_points, fill=BLUE + (255,))
    
    # Curved swoosh/accent below the tail
    swoosh_points = [
        (int(130 * scale), int(155 * scale)),  # Left start
        (int(160 * scale), int(185 * scale)),  # Lower left
        (int(220 * scale), int(210 * scale)),  # Mid bottom
        (int(300 * scale), int(195 * scale)),  # Right mid
        (int(355 * scale), int(220 * scale)),  # Right curve start
        (int(370 * scale), int(250 * scale)),  # Right bottom
        (int(340 * scale), int(260 * scale)),  # Right end
        (int(290 * scale), int(240 * scale)),  # Inner right
        (int(200 * scale), int(250 * scale)),  # Inner mid
        (int(120 * scale), int(230 * scale)),  # Inner left
        (int(100 * scale), int(190 * scale)),  # Left bottom
        (int(110 * scale), int(160 * scale)),  # Left curve back
    ]
    draw.polygon(swoosh_points, fill=BLUE + (255,))
    
    # Draw FLY text
    try:
        # Try to use a bold font
        font_size = int(130 * scale)
        try:
            font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", font_size)
        except:
            try:
                font = ImageFont.truetype("/usr/share/fonts/TTF/DejaVuSans-Bold.ttf", font_size)
            except:
                font = ImageFont.load_default()
    except:
        font = ImageFont.load_default()
    
    text = "FLY"
    
    # Get text bounding box
    bbox = draw.textbbox((0, 0), text, font=font)
    text_width = bbox[2] - bbox[0]
    text_height = bbox[3] - bbox[1]
    
    # Position text in lower part of circle
    text_x = center - text_width // 2
    text_y = int(320 * scale)
    
    draw.text((text_x, text_y), text, fill=BLUE + (255,), font=font)
    
    return img


def create_adaptive_icon(size=512):
    """Create adaptive icon foreground (just the design, no background circle)"""
    img = Image.new('RGBA', (size, size), TRANSPARENT)
    draw = ImageDraw.Draw(img)
    
    scale = size / 512
    center = size // 2
    
    # Draw airplane tail fin
    tail_points = [
        (int(200 * scale), int(90 * scale)),
        (int(310 * scale), int(90 * scale)),
        (int(355 * scale), int(170 * scale)),
        (int(340 * scale), int(210 * scale)),
        (int(285 * scale), int(210 * scale)),
        (int(250 * scale), int(145 * scale)),
        (int(210 * scale), int(145 * scale)),
    ]
    draw.polygon(tail_points, fill=WHITE + (255,))
    
    # Swoosh
    swoosh_points = [
        (int(130 * scale), int(155 * scale)),
        (int(160 * scale), int(185 * scale)),
        (int(220 * scale), int(210 * scale)),
        (int(300 * scale), int(195 * scale)),
        (int(355 * scale), int(220 * scale)),
        (int(370 * scale), int(250 * scale)),
        (int(340 * scale), int(260 * scale)),
        (int(290 * scale), int(240 * scale)),
        (int(200 * scale), int(250 * scale)),
        (int(120 * scale), int(230 * scale)),
        (int(100 * scale), int(190 * scale)),
        (int(110 * scale), int(160 * scale)),
    ]
    draw.polygon(swoosh_points, fill=WHITE + (255,))
    
    # FLY text
    try:
        font_size = int(130 * scale)
        try:
            font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", font_size)
        except:
            font = ImageFont.load_default()
    except:
        font = ImageFont.load_default()
    
    text = "FLY"
    bbox = draw.textbbox((0, 0), text, font=font)
    text_width = bbox[2] - bbox[0]
    text_x = center - text_width // 2
    text_y = int(320 * scale)
    
    draw.text((text_x, text_y), text, fill=WHITE + (255,), font=font)
    
    return img


def main():
    output_dir = "/app/frontend/assets/images"
    
    # Create main logo (512x512)
    logo = create_logo(512)
    logo.save(f"{output_dir}/icon.png", "PNG")
    print(f"Created: {output_dir}/icon.png")
    
    # Create adaptive icon foreground (white design on transparent)
    adaptive = create_adaptive_icon(512)
    adaptive.save(f"{output_dir}/adaptive-icon.png", "PNG")
    print(f"Created: {output_dir}/adaptive-icon.png")
    
    # Create splash icon
    splash = create_logo(1024)
    splash.save(f"{output_dir}/splash-icon.png", "PNG")
    print(f"Created: {output_dir}/splash-icon.png")
    
    # Create favicon
    favicon = create_logo(192)
    favicon.save(f"{output_dir}/favicon.png", "PNG")
    print(f"Created: {output_dir}/favicon.png")
    
    print("\n✅ All logo files generated successfully!")
    print("Brand color: #1976D2 (Material Blue)")


if __name__ == "__main__":
    main()
