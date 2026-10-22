#!/usr/bin/env python3
"""
generate_portfolio_assets.py
Generates high-fidelity visual assets for Vandan Patel's "Night Flight" portfolio:
1. og-image.png (1200 x 630) — Open Graph social card
2. project-transit.png (1280 x 800) — Full Stack Transit Tracker mockup
3. project-server.png (1280 x 800) — Multi-Threaded HTTP Web Server mockup
4. project-grading.png (1280 x 800) — TA Grading Automation System mockup
5. project-jobs.png (1280 x 800) — Job Listing Aggregator & Analytics mockup
6. avatar.png (800 x 800) — Profile portrait / developer emblem
7. App icons (180x180, 192x192, 512x512)
"""

import os
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

# Base Colors
C_CANVAS = (11, 11, 16)      # #0B0B10
C_SURFACE = (20, 20, 27)     # #14141B
C_SURFACE_ALT = (28, 29, 38) # #1C1D26
C_LINE = (255, 255, 255, 23) # line rgba(255,255,255,0.09)
C_INK = (244, 243, 240)      # text #F4F3F0
C_MUTED = (160, 161, 173)    # text muted
C_EMBER = (229, 72, 77)      # #E5484D
C_EMBER_LIGHT = (255, 107, 94)# #FF6B5E
C_ACID_GREEN = (87, 227, 137)# #57E389 (dragon eye green)
C_CYAN = (56, 189, 248)      # #38BDF8
C_YELLOW = (251, 191, 36)    # #FBBF24

def get_font(family, size, bold=False):
    """Safely returns best matching system font."""
    font_paths = {
        'display': [
            '/System/Library/Fonts/Supplemental/Georgia Bold.ttf' if bold else '/System/Library/Fonts/Supplemental/Georgia.ttf',
            '/System/Library/Fonts/HelveticaNeue.ttc',
            '/System/Library/Fonts/SFNS.ttf',
        ],
        'sans': [
            '/System/Library/Fonts/SFNS.ttf',
            '/System/Library/Fonts/HelveticaNeue.ttc',
            '/System/Library/Fonts/Supplemental/Arial Bold.ttf' if bold else '/System/Library/Fonts/Supplemental/Arial.ttf',
        ],
        'mono': [
            '/System/Library/Fonts/Menlo.ttc',
            '/System/Library/Fonts/Supplemental/Courier New.ttf',
        ]
    }
    for p in font_paths.get(family, font_paths['sans']):
        if os.path.exists(p):
            try:
                return ImageFont.truetype(p, size)
            except Exception:
                continue
    return ImageFont.load_default()

def draw_dot_grid(draw, width, height, spacing=28, color=(255, 255, 255, 12)):
    """Draws a refined micro-dot grid."""
    for x in range(spacing // 2, width, spacing):
        for y in range(spacing // 2, height, spacing):
            draw.point((x, y), fill=color)

def draw_radial_glow(img, cx, cy, radius, color, max_alpha=120):
    """Draws a radial ambient glow using numpy."""
    glow = Image.new('RGBA', img.size, (0, 0, 0, 0))
    # Draw circle then blur
    d = ImageDraw.Draw(glow)
    d.ellipse([cx - radius, cy - radius, cx + radius, cy + radius], fill=(color[0], color[1], color[2], max_alpha))
    glow = glow.filter(ImageFilter.GaussianBlur(radius * 0.7))
    img.alpha_composite(glow)

def draw_mac_window_header(draw, x, y, width, height, title, font_mono):
    """Draws sleek dark window header with control dots and title."""
    draw.rounded_rectangle([x, y, x + width, y + height], radius=16, fill=C_SURFACE, outline=(255, 255, 255, 25), width=1)
    # Header bar background
    draw.rounded_rectangle([x, y, x + width, y + 44], radius=16, corners=(True, True, False, False), fill=C_SURFACE_ALT)
    draw.line([x, y + 44, x + width, y + 44], fill=(255, 255, 255, 18), width=1)
    
    # 3 dots
    dot_y = y + 22
    draw.ellipse([x + 20, dot_y - 6, x + 32, dot_y + 6], fill=(239, 68, 68))
    draw.ellipse([x + 40, dot_y - 6, x + 52, dot_y + 6], fill=(245, 158, 11))
    draw.ellipse([x + 60, dot_y - 6, x + 72, dot_y + 6], fill=(16, 185, 129))
    
    # Title centered
    draw.text((x + 90, y + 14), title, fill=C_MUTED, font=font_mono)

# ==============================================================================
# 1. OPEN GRAPH SOCIAL CARD (1200 x 630)
# ==============================================================================
def generate_og_image():
    print("Generating Open Graph Social Card (1200 x 630)...")
    W, H = 1200, 630
    img = Image.new('RGBA', (W, H), C_CANVAS)
    
    # 1. Background glows
    draw_radial_glow(img, 980, 240, 320, C_EMBER, max_alpha=90)
    draw_radial_glow(img, 850, 480, 250, C_ACID_GREEN, max_alpha=40)
    draw_radial_glow(img, 150, 550, 260, C_EMBER, max_alpha=50)

    # 2. Composite Night Fury
    dragon_path = 'public/images/night-fury/frame_2.jpg'
    if os.path.exists(dragon_path):
        dragon = Image.open(dragon_path).convert('RGBA')
        # Scale & position dragon in right half
        dw, dh = dragon.size
        target_h = 580
        target_w = int(dw * (target_h / dh))
        dragon_resized = dragon.resize((target_w, target_h), Image.Resampling.LANCZOS)
        
        # Create subtle vignette alpha mask
        mask = Image.new('L', (target_w, target_h), 0)
        mdraw = ImageDraw.Draw(mask)
        for i in range(target_w):
            alpha = int(255 * min(1.0, (i / (target_w * 0.45))))
            mdraw.line([i, 0, i, target_h], fill=alpha)
        # Soft top and bottom fade
        for j in range(target_h):
            t_fade = min(1.0, j / 60)
            b_fade = min(1.0, (target_h - j) / 60)
            factor = t_fade * b_fade
            if factor < 1.0:
                for k in range(target_w):
                    old_a = mask.getpixel((k, j))
                    mask.putpixel((k, j), int(old_a * factor))
                    
        dragon_resized.putalpha(mask)
        img.alpha_composite(dragon_resized, (W - target_w + 40, 25))

    draw = ImageDraw.Draw(img)
    draw_dot_grid(draw, W, H, spacing=32, color=(255, 255, 255, 10))

    # Outer fine border
    draw.rounded_rectangle([16, 16, W - 16, H - 16], radius=24, outline=(255, 255, 255, 20), width=1)
    
    # Fonts
    f_eyebrow = get_font('mono', 15, bold=True)
    f_display = get_font('display', 64, bold=True)
    f_role = get_font('sans', 24, bold=True)
    f_body = get_font('sans', 19)
    f_tag = get_font('sans', 15, bold=True)
    f_foot = get_font('mono', 14)

    # Top Eyebrow Badge
    bx, by = 64, 68
    badge_text = "INCOMING SWE INTERN · FANATICS COLLECTIBLES"
    bw, bh = 470, 36
    draw.rounded_rectangle([bx, by, bx + bw, by + bh], radius=18, fill=(28, 29, 38, 220), outline=(229, 72, 77, 120), width=1)
    # Pulsing red dot
    draw.ellipse([bx + 14, by + 12, bx + 26, by + 24], fill=C_EMBER)
    draw.text((bx + 36, by + 9), badge_text, fill=C_INK, font=f_eyebrow)

    # Main Display Title
    tx, ty = 64, 138
    draw.text((tx, ty), "Vandan Patel", fill=C_INK, font=f_display)

    # Subtitle with Ember Accent
    draw.text((tx, ty + 84), "Computer Science · SUNY Oswego '26", fill=C_EMBER_LIGHT, font=f_role)

    # Paragraph bio
    bio_lines = [
        "Building clean, useful software with a thoughtful engineering mindset.",
        "From full-stack telemetry dashboards to high-concurrency systems."
    ]
    draw.text((tx, ty + 132), bio_lines[0], fill=C_MUTED, font=f_body)
    draw.text((tx, ty + 162), bio_lines[1], fill=C_MUTED, font=f_body)

    # Tag Pills
    tags = ["Full-Stack Architecture", "Concurrent Systems", "ETL & Automation"]
    tag_x = tx
    tag_y = ty + 224
    for tag in tags:
        # Measure pill
        pill_w = len(tag) * 9 + 32
        draw.rounded_rectangle([tag_x, tag_y, tag_x + pill_w, tag_y + 36], radius=12, fill=(20, 20, 27, 200), outline=(255, 255, 255, 30), width=1)
        draw.text((tag_x + 16, tag_y + 8), tag, fill=C_INK, font=f_tag)
        tag_x += pill_w + 12

    # Bottom Telemetry Divider & Stats
    foot_y = H - 96
    draw.line([tx, foot_y, tx + 620, foot_y], fill=(255, 255, 255, 25), width=1)
    
    stats_left = "30+ STAFF SUPPORTED   ·   50% FASTER WORKFLOWS"
    draw.text((tx, foot_y + 18), stats_left, fill=C_MUTED, font=f_foot)

    url_text = "vandanpatel.me"
    draw.text((tx + 500, foot_y + 18), url_text, fill=C_EMBER, font=f_foot)

    # Save
    os.makedirs('public/images', exist_ok=True)
    img.save('public/images/og-image.png', format='PNG', optimize=True)
    img.save('public/og-image.png', format='PNG', optimize=True)
    print("Saved public/images/og-image.png and public/og-image.png")

# ==============================================================================
# 2. PROJECT MOCKUP 1: FULL STACK TRANSIT TRACKER (1280 x 800)
# ==============================================================================
def generate_project_transit():
    print("Generating Project Mockup: Full Stack Transit Tracker (1280 x 800)...")
    W, H = 1280, 800
    img = Image.new('RGBA', (W, H), C_CANVAS)
    draw = ImageDraw.Draw(img)
    draw_dot_grid(draw, W, H, spacing=28, color=(255, 255, 255, 8))
    draw_radial_glow(img, 900, 300, 300, C_CYAN, max_alpha=40)
    draw_radial_glow(img, 300, 500, 280, C_EMBER, max_alpha=40)

    # Window Container
    wx, wy, ww, wh = 48, 48, W - 96, H - 96
    f_mono = get_font('mono', 13)
    f_title = get_font('sans', 20, bold=True)
    f_head = get_font('sans', 15, bold=True)
    f_body = get_font('sans', 14)
    f_big = get_font('mono', 26, bold=True)
    f_small = get_font('mono', 12)

    draw_mac_window_header(draw, wx, wy, ww, wh, "centro-transit-telemetry.app — Live GPS Fleet Stream", f_mono)

    # Inner Workspace
    content_y = wy + 60
    # Left Column: Routes & ETAs (380px wide)
    lw = 380
    draw.rounded_rectangle([wx + 24, content_y, wx + 24 + lw, wy + wh - 24], radius=12, fill=C_SURFACE_ALT, outline=(255, 255, 255, 20), width=1)
    
    # Left header
    draw.text((wx + 44, content_y + 20), "ACTIVE CAMPUS ROUTES", fill=C_MUTED, font=f_small)
    draw.text((wx + 44, content_y + 44), "Centro Fleet Monitor", fill=C_INK, font=f_title)

    # 3 Route Cards
    routes = [
        {"name": "Route 11 · Campus Express", "eta": "2 MINS", "status": "ON TIME", "color": C_CYAN, "occ": "42% Occupied"},
        {"name": "Route 10 · Downtown Loop", "eta": "7 MINS", "status": "ON TIME", "color": C_ACID_GREEN, "occ": "68% Occupied"},
        {"name": "Route 12 · Residential Link", "eta": "14 MINS", "status": "SCHEDULED", "color": C_YELLOW, "occ": "20% Occupied"}
    ]
    card_y = content_y + 90
    for r in routes:
        draw.rounded_rectangle([wx + 40, card_y, wx + 24 + lw - 16, card_y + 110], radius=10, fill=C_SURFACE, outline=(255, 255, 255, 25), width=1)
        # Status pill
        draw.text((wx + 56, card_y + 16), r["name"], fill=C_INK, font=f_head)
        draw.text((wx + 56, card_y + 46), f"Next Arrival: {r['eta']}", fill=r["color"], font=f_big)
        draw.text((wx + 56, card_y + 80), f"{r['status']} · {r['occ']}", fill=C_MUTED, font=f_small)
        card_y += 126

    # Bottom stat inside left panel
    draw.text((wx + 44, card_y + 10), "7,000+ Students Served Daily", fill=C_EMBER_LIGHT, font=f_head)

    # Right Column: Live Telemetry Map Simulation
    rx = wx + 24 + lw + 20
    rw = ww - lw - 68
    rh = wh - 84
    draw.rounded_rectangle([rx, content_y, rx + rw, content_y + rh], radius=12, fill=(15, 16, 22), outline=(255, 255, 255, 20), width=1)

    # Draw Map Roads / Grid
    map_draw = ImageDraw.Draw(img)
    roads = [
        [(rx + 40, content_y + 140), (rx + rw - 40, content_y + 140)],
        [(rx + 40, content_y + 280), (rx + rw - 40, content_y + 280)],
        [(rx + 40, content_y + 440), (rx + rw - 40, content_y + 440)],
        [(rx + 140, content_y + 40), (rx + 140, content_y + rh - 40)],
        [(rx + 360, content_y + 40), (rx + 360, content_y + rh - 40)],
        [(rx + 560, content_y + 40), (rx + 560, content_y + rh - 40)],
    ]
    for road in roads:
        map_draw.line(road, fill=(35, 38, 52), width=12)
        map_draw.line(road, fill=(45, 50, 68), width=2)

    # Glowing Cyan Transit Route Path
    route_path = [
        (rx + 140, content_y + 440),
        (rx + 140, content_y + 280),
        (rx + 360, content_y + 280),
        (rx + 360, content_y + 140),
        (rx + rw - 120, content_y + 140)
    ]
    for i in range(len(route_path) - 1):
        p1 = route_path[i]
        p2 = route_path[i+1]
        map_draw.line([p1, p2], fill=(56, 189, 248, 80), width=10)
        map_draw.line([p1, p2], fill=C_CYAN, width=4)

    # Active Bus GPS Node (Route 11 Bus)
    bus_x, bus_y = rx + 360, content_y + 210
    map_draw.ellipse([bus_x - 24, bus_y - 24, bus_x + 24, bus_y + 24], fill=(229, 72, 77, 60))
    map_draw.ellipse([bus_x - 12, bus_y - 12, bus_x + 12, bus_y + 12], fill=C_EMBER)
    map_draw.ellipse([bus_x - 5, bus_y - 5, bus_x + 5, bus_y + 5], fill=C_INK)

    # Tooltip popup above bus
    tw, th = 260, 72
    map_draw.rounded_rectangle([bus_x - 130, bus_y - 94, bus_x + 130, bus_y - 22], radius=8, fill=(28, 29, 38, 245), outline=C_CYAN, width=1)
    map_draw.text((bus_x - 116, bus_y - 84), "VEHICLE #4102 · ROUTE 11", fill=C_CYAN, font=f_small)
    map_draw.text((bus_x - 116, bus_y - 64), "Campus Center in 2m 45s", fill=C_INK, font=f_head)
    map_draw.text((bus_x - 116, bus_y - 42), "Velocity: 24 mph · GPS Lock", fill=C_MUTED, font=f_small)

    # Bottom Tech Stack Badges
    tech_y = content_y + rh - 56
    techs = ["React 18", "Flask REST API", "MySQL Geolocation", "Live WebSockets"]
    bx = rx + 24
    for t in techs:
        pw = len(t) * 9 + 24
        map_draw.rounded_rectangle([bx, tech_y, bx + pw, tech_y + 32], radius=6, fill=C_SURFACE_ALT, outline=(255, 255, 255, 30), width=1)
        map_draw.text((bx + 12, tech_y + 8), t, fill=C_INK, font=f_small)
        bx += pw + 12

    img.save('public/images/projects/transit-tracker.png', format='PNG', optimize=True)
    print("Saved public/images/projects/transit-tracker.png")

# ==============================================================================
# 3. PROJECT MOCKUP 2: MULTI-THREADED HTTP WEB SERVER (1280 x 800)
# ==============================================================================
def generate_project_server():
    print("Generating Project Mockup: Multi-Threaded HTTP Web Server (1280 x 800)...")
    W, H = 1280, 800
    img = Image.new('RGBA', (W, H), C_CANVAS)
    draw = ImageDraw.Draw(img)
    draw_dot_grid(draw, W, H, spacing=28, color=(255, 255, 255, 8))
    draw_radial_glow(img, 1000, 200, 320, C_EMBER, max_alpha=45)
    draw_radial_glow(img, 200, 600, 260, C_ACID_GREEN, max_alpha=35)

    wx, wy, ww, wh = 48, 48, W - 96, H - 96
    f_mono = get_font('mono', 13)
    f_title = get_font('sans', 20, bold=True)
    f_head = get_font('mono', 14, bold=True)
    f_small = get_font('mono', 12)
    f_big = get_font('mono', 32, bold=True)

    draw_mac_window_header(draw, wx, wy, ww, wh, "posix-daemon — c++17 — 4-thread-pool [pid: 84920]", f_mono)

    content_y = wy + 64
    
    # Top Stats Bar
    stat_cards = [
        {"val": "14,850", "unit": "req/sec", "label": "THROUGHPUT PEAK", "color": C_EMBER},
        {"val": "0.34", "unit": "ms", "label": "P95 LATENCY", "color": C_ACID_GREEN},
        {"val": "4 / 4", "unit": "active", "label": "WORKER POOL", "color": C_CYAN},
        {"val": "0.00%", "unit": "loss", "label": "SOCKET DROP RATE", "color": C_INK}
    ]
    card_w = (ww - 48 - (len(stat_cards) - 1) * 16) // len(stat_cards)
    for i, sc in enumerate(stat_cards):
        cx = wx + 24 + i * (card_w + 16)
        draw.rounded_rectangle([cx, content_y, cx + card_w, content_y + 90], radius=10, fill=C_SURFACE_ALT, outline=(255, 255, 255, 20), width=1)
        draw.text((cx + 18, content_y + 14), sc["label"], fill=C_MUTED, font=f_small)
        draw.text((cx + 18, content_y + 36), sc["val"], fill=sc["color"], font=f_big)
        draw.text((cx + 18 + len(sc["val"]) * 20, content_y + 46), sc["unit"], fill=C_MUTED, font=f_small)

    # Main Pipeline Architecture Box
    pipe_y = content_y + 110
    pipe_h = 240
    draw.rounded_rectangle([wx + 24, pipe_y, wx + ww - 24, pipe_y + pipe_h], radius=12, fill=C_SURFACE, outline=(255, 255, 255, 25), width=1)
    draw.text((wx + 44, pipe_y + 18), "CONCURRENCY ENGINE · PIPELINE TOPOLOGY", fill=C_MUTED, font=f_small)

    # 4 Thread Worker Cards inside
    threads = [
        {"id": "WORKER #0", "state": "PARSING HTTP/1.1", "task": "GET /api/v1/metrics · 200 OK", "color": C_EMBER},
        {"id": "WORKER #1", "state": "SOCKET I/O DISPATCH", "task": "GET /assets/bundle.js · 304", "color": C_ACID_GREEN},
        {"id": "WORKER #2", "state": "EPOLL EVENT WAIT", "task": "Listening fd=48 (Keep-Alive)", "color": C_CYAN},
        {"id": "WORKER #3", "state": "TASK QUEUE DEQUEUE", "task": "pthread_cond_wait(&queue_cv)", "color": C_YELLOW}
    ]
    tw = (ww - 88 - 3 * 16) // 4
    for j, th in enumerate(threads):
        tx = wx + 44 + j * (tw + 16)
        ty = pipe_y + 54
        draw.rounded_rectangle([tx, ty, tx + tw, ty + 160], radius=8, fill=C_SURFACE_ALT, outline=(255, 255, 255, 20), width=1)
        # Pulse indicator
        draw.ellipse([tx + 14, ty + 16, tx + 24, ty + 26], fill=th["color"])
        draw.text((tx + 32, ty + 14), th["id"], fill=C_INK, font=f_head)
        draw.text((tx + 14, ty + 50), "STATE:", fill=C_MUTED, font=f_small)
        draw.text((tx + 14, ty + 70), th["state"], fill=th["color"], font=f_head)
        draw.text((tx + 14, ty + 104), "CURRENT OP:", fill=C_MUTED, font=f_small)
        draw.text((tx + 14, ty + 124), th["task"], fill=C_INK, font=f_small)

    # Terminal Log Output Box (Bottom)
    term_y = pipe_y + pipe_h + 16
    term_h = wh - (term_y - wy) - 24
    draw.rounded_rectangle([wx + 24, term_y, wx + ww - 24, term_y + term_h], radius=10, fill=(10, 11, 15), outline=(255, 255, 255, 20), width=1)
    
    logs = [
        "[00:04:12.102] [CORE] Initialized thread-safe task queue with std::mutex & std::condition_variable",
        "[00:04:12.105] [POLL] Registered epoll listener on 0.0.0.0:8080 (socket fd=3, max_events=1024)",
        "[00:04:12.890] [WORKER-0] Accepted connection fd=18 from 127.0.0.1:54210 -> Dispatched HTTP/1.1 200 OK (0.24ms)",
        "[00:04:12.912] [WORKER-1] Zero-copy sendfile() completed for fd=19 -> 1.4 MB transfer finished (0.31ms)",
        "[00:04:13.001] [BENCH] 100,000 requests processed | RSS: 12.4 MB | 0 connection errors | Latency p99: 0.82ms"
    ]
    for k, log in enumerate(logs):
        color = C_EMBER_LIGHT if "BENCH" in log else (C_ACID_GREEN if "WORKER" in log else C_MUTED)
        draw.text((wx + 44, term_y + 16 + k * 26), log, fill=color, font=f_mono)

    img.save('public/images/projects/http-server.png', format='PNG', optimize=True)
    print("Saved public/images/projects/http-server.png")

# ==============================================================================
# 4. PROJECT MOCKUP 3: TA GRADING AUTOMATION SYSTEM (1280 x 800)
# ==============================================================================
def generate_project_grading():
    print("Generating Project Mockup: TA Grading Automation System (1280 x 800)...")
    W, H = 1280, 800
    img = Image.new('RGBA', (W, H), C_CANVAS)
    draw = ImageDraw.Draw(img)
    draw_dot_grid(draw, W, H, spacing=28, color=(255, 255, 255, 8))
    draw_radial_glow(img, 980, 240, 280, C_ACID_GREEN, max_alpha=40)
    draw_radial_glow(img, 240, 540, 280, C_EMBER, max_alpha=35)

    wx, wy, ww, wh = 48, 48, W - 96, H - 96
    f_mono = get_font('mono', 13)
    f_title = get_font('sans', 20, bold=True)
    f_head = get_font('sans', 15, bold=True)
    f_small = get_font('mono', 12)
    f_big = get_font('mono', 30, bold=True)

    draw_mac_window_header(draw, wx, wy, ww, wh, "grading-engine.py — Batch Evaluation & HTML Report Dispatcher", f_mono)

    content_y = wy + 64
    
    # Velocity Impact Banner
    banner_w = ww - 48
    draw.rounded_rectangle([wx + 24, content_y, wx + 24 + banner_w, content_y + 100], radius=12, fill=C_SURFACE_ALT, outline=(229, 72, 77, 120), width=1)
    
    draw.text((wx + 48, content_y + 18), "WORKFLOW TIME REDUCTION", fill=C_MUTED, font=f_small)
    draw.text((wx + 48, content_y + 42), "3 Hours ➔ 15 Minutes", fill=C_EMBER, font=f_big)
    draw.text((wx + 440, content_y + 46), "92% repetitive time eliminated across all assignment cycles", fill=C_INK, font=f_head)

    # 4 Pipeline Stages Progress Bar
    pipe_y = content_y + 118
    stages = [
        {"name": "1. AST Code Parsing", "stat": "48/48 VALID", "prog": 1.0, "color": C_ACID_GREEN},
        {"name": "2. Unit Test Matrix", "stat": "576 ASSERTIONS", "prog": 1.0, "color": C_ACID_GREEN},
        {"name": "3. Rubric Score Calc", "stat": "100% COMPLETE", "prog": 1.0, "color": C_CYAN},
        {"name": "4. HTML Report & Mail", "stat": "QUEUED & DISPATCHED", "prog": 1.0, "color": C_EMBER}
    ]
    sw = (banner_w - 3 * 16) // 4
    for i, st in enumerate(stages):
        sx = wx + 24 + i * (sw + 16)
        draw.rounded_rectangle([sx, pipe_y, sx + sw, pipe_y + 80], radius=8, fill=C_SURFACE, outline=(255, 255, 255, 20), width=1)
        draw.text((sx + 16, pipe_y + 14), st["name"], fill=C_INK, font=f_small)
        draw.text((sx + 16, pipe_y + 36), st["stat"], fill=st["color"], font=f_head)
        # progress bar
        draw.rectangle([sx + 16, pipe_y + 60, sx + sw - 16, pipe_y + 66], fill=(40, 42, 54))
        draw.rectangle([sx + 16, pipe_y + 60, sx + 16 + int((sw - 32) * st["prog"]), pipe_y + 66], fill=st["color"])

    # Batch Student Results Table
    table_y = pipe_y + 98
    table_h = wh - (table_y - wy) - 24
    draw.rounded_rectangle([wx + 24, table_y, wx + 24 + banner_w, table_y + table_h], radius=10, fill=(13, 14, 19), outline=(255, 255, 255, 20), width=1)
    
    # Table Header
    headers = [("STUDENT ID", 44), ("SYNTAX / AST", 220), ("TEST SUITE", 420), ("RUBRIC GRADE", 640), ("STATUS", 860)]
    for h_name, hx in headers:
        draw.text((wx + 24 + hx, table_y + 16), h_name, fill=C_MUTED, font=f_small)
    draw.line([wx + 40, table_y + 40, wx + ww - 40, table_y + 40], fill=(255, 255, 255, 20), width=1)

    rows = [
        ("STU-10482", "Clean AST (0 warnings)", "12 / 12 Passed (100%)", "100.0 / 100", "Report Dispatched", C_ACID_GREEN),
        ("STU-10483", "Clean AST (PEP8 compliant)", "11 / 12 Passed (92%)", "95.0 / 100", "Report Dispatched", C_ACID_GREEN),
        ("STU-10484", "Docstring missing (-2)", "12 / 12 Passed (100%)", "98.0 / 100", "Report Dispatched", C_ACID_GREEN),
        ("STU-10485", "Recursion limit edge (-5)", "10 / 12 Passed (83%)", "88.0 / 100", "Report Dispatched", C_CYAN),
        ("STU-10486", "Clean AST (0 warnings)", "12 / 12 Passed (100%)", "100.0 / 100", "Report Dispatched", C_ACID_GREEN),
        ("STU-10487", "Type hinting verified", "12 / 12 Passed (100%)", "100.0 / 100", "Report Dispatched", C_ACID_GREEN)
    ]
    for r_idx, row in enumerate(rows):
        ry = table_y + 54 + r_idx * 40
        draw.text((wx + 24 + 44, ry), row[0], fill=C_INK, font=f_mono)
        draw.text((wx + 24 + 220, ry), row[1], fill=C_MUTED, font=f_small)
        draw.text((wx + 24 + 420, ry), row[2], fill=C_INK, font=f_mono)
        draw.text((wx + 24 + 640, ry), row[3], fill=row[5], font=f_head)
        draw.text((wx + 24 + 860, ry), row[4], fill=C_ACID_GREEN, font=f_small)

    img.save('public/images/projects/grading-automation.png', format='PNG', optimize=True)
    print("Saved public/images/projects/grading-automation.png")

# ==============================================================================
# 5. PROJECT MOCKUP 4: JOB LISTING AGGREGATOR (1280 x 800)
# ==============================================================================
def generate_project_jobs():
    print("Generating Project Mockup: Job Listing Aggregator (1280 x 800)...")
    W, H = 1280, 800
    img = Image.new('RGBA', (W, H), C_CANVAS)
    draw = ImageDraw.Draw(img)
    draw_dot_grid(draw, W, H, spacing=28, color=(255, 255, 255, 8))
    draw_radial_glow(img, 1000, 300, 300, C_YELLOW, max_alpha=35)
    draw_radial_glow(img, 240, 500, 260, C_CYAN, max_alpha=40)

    wx, wy, ww, wh = 48, 48, W - 96, H - 96
    f_mono = get_font('mono', 13)
    f_title = get_font('sans', 20, bold=True)
    f_head = get_font('sans', 15, bold=True)
    f_small = get_font('mono', 12)
    f_big = get_font('mono', 28, bold=True)

    draw_mac_window_header(draw, wx, wy, ww, wh, "market-intelligence-crawler — Selenium & Tableau Analytics", f_mono)

    content_y = wy + 64

    # Top KPI Metrics Cards
    kpis = [
        {"val": "250+", "label": "DAILY POSTINGS INGESTED", "color": C_EMBER},
        {"val": "99.4%", "label": "ETL DEDUPLICATION ACCURACY", "color": C_ACID_GREEN},
        {"val": "14 Sites", "label": "CONCURRENT SPIDER TARGETS", "color": C_CYAN},
        {"val": "Daily Sync", "label": "TABLEAU PIPELINE REFRESH", "color": C_YELLOW}
    ]
    card_w = (ww - 48 - 3 * 16) // 4
    for i, kp in enumerate(kpis):
        kx = wx + 24 + i * (card_w + 16)
        draw.rounded_rectangle([kx, content_y, kx + card_w, content_y + 84], radius=10, fill=C_SURFACE_ALT, outline=(255, 255, 255, 20), width=1)
        draw.text((kx + 16, content_y + 14), kp["label"], fill=C_MUTED, font=f_small)
        draw.text((kx + 16, content_y + 38), kp["val"], fill=kp["color"], font=f_big)

    # Main Grid: Left Crawler Status, Right Analytics Chart
    body_y = content_y + 104
    body_h = wh - (body_y - wy) - 24
    
    # Left: Crawler Status Feed (460px)
    cw = 460
    draw.rounded_rectangle([wx + 24, body_y, wx + 24 + cw, body_y + body_h], radius=10, fill=C_SURFACE, outline=(255, 255, 255, 20), width=1)
    draw.text((wx + 44, body_y + 18), "DISTRIBUTED SCRAPER WORKERS", fill=C_MUTED, font=f_small)
    
    workers = [
        {"name": "Worker 1 · Selenium Headless", "target": "LinkedIn Jobs (NY / Remote)", "rate": "38 postings/min", "color": C_CYAN},
        {"name": "Worker 2 · BeautifulSoup Parser", "target": "Indeed Tech Category", "rate": "54 postings/min", "color": C_ACID_GREEN},
        {"name": "Worker 3 · Career Fair API", "target": "Handshake Campus Hub", "rate": "22 postings/min", "color": C_YELLOW},
        {"name": "ETL Normalizer · SQL Pipeline", "target": "Schema Deduplication & Cleaning", "rate": "PostgreSQL Ready", "color": C_EMBER}
    ]
    for j, wk in enumerate(workers):
        wy_pos = body_y + 54 + j * 94
        draw.rounded_rectangle([wx + 40, wy_pos, wx + 24 + cw - 16, wy_pos + 80], radius=8, fill=C_SURFACE_ALT, outline=(255, 255, 255, 15), width=1)
        draw.ellipse([wx + 56, wy_pos + 18, wx + 66, wy_pos + 28], fill=wk["color"])
        draw.text((wx + 74, wy_pos + 15), wk["name"], fill=C_INK, font=f_head)
        draw.text((wx + 56, wy_pos + 38), f"Target: {wk['target']}", fill=C_MUTED, font=f_small)
        draw.text((wx + 56, wy_pos + 56), f"Throughput: {wk['rate']}", fill=wk["color"], font=f_small)

    # Right: Market Demand Analytics Bar Chart
    chart_x = wx + 24 + cw + 20
    chart_w = ww - cw - 68
    draw.rounded_rectangle([chart_x, body_y, chart_x + chart_w, body_y + body_h], radius=10, fill=C_SURFACE, outline=(255, 255, 255, 20), width=1)
    draw.text((chart_x + 24, body_y + 18), "MARKET SKILL FREQUENCY DEMAND (TABLEAU EXPORT)", fill=C_MUTED, font=f_small)
    
    skills_data = [
        ("Python & Flask", 0.88, "88% of postings", C_EMBER),
        ("React & TypeScript", 0.76, "76% of postings", C_CYAN),
        ("SQL & Database Design", 0.68, "68% of postings", C_ACID_GREEN),
        ("Docker & CI/CD", 0.54, "54% of postings", C_YELLOW),
        ("C++ & Systems Concurrency", 0.42, "42% of postings", C_INK),
        ("Selenium / Web Automation", 0.38, "38% of postings", C_MUTED)
    ]
    for k, (sk_name, pct, label, bar_color) in enumerate(skills_data):
        sy = body_y + 60 + k * 64
        draw.text((chart_x + 24, sy), sk_name, fill=C_INK, font=f_head)
        draw.text((chart_x + chart_w - 180, sy), label, fill=C_MUTED, font=f_small)
        
        # Bar track
        max_bw = chart_w - 48
        draw.rectangle([chart_x + 24, sy + 26, chart_x + 24 + max_bw, sy + 38], fill=(35, 37, 48))
        draw.rectangle([chart_x + 24, sy + 26, chart_x + 24 + int(max_bw * pct), sy + 38], fill=bar_color)

    img.save('public/images/projects/job-aggregator.png', format='PNG', optimize=True)
    print("Saved public/images/projects/job-aggregator.png")

# ==============================================================================
# 6. PROFILE AVATAR & MONOGRAM EMBLEM (800 x 800)
# ==============================================================================
def generate_avatar():
    print("Generating Profile Avatar Monogram (800 x 800)...")
    S = 800
    img = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # Glow in center
    cx, cy = S // 2, S // 2
    draw_radial_glow(img, cx, cy, 340, C_EMBER, max_alpha=120)
    draw_radial_glow(img, cx, cy, 220, C_ACID_GREEN, max_alpha=50)

    # Base Disc
    r_outer = 350
    draw.ellipse([cx - r_outer, cy - r_outer, cx + r_outer, cy + r_outer], fill=C_CANVAS, outline=(255, 255, 255, 30), width=2)
    
    # Outer Tech Ticks / Degree Rings
    for deg in range(0, 360, 10):
        rad = math.radians(deg)
        inner_r = r_outer - (14 if deg % 30 == 0 else 6)
        x1 = cx + int(inner_r * math.cos(rad))
        y1 = cy + int(inner_r * math.sin(rad))
        x2 = cx + int(r_outer * math.cos(rad))
        y2 = cy + int(r_outer * math.sin(rad))
        col = C_EMBER if deg % 90 == 0 else (255, 255, 255, 50)
        draw.line([(x1, y1), (x2, y2)], fill=col, width=2 if deg % 30 == 0 else 1)

    # Middle Ember Ring
    r_mid = 300
    draw.ellipse([cx - r_mid, cy - r_mid, cx + r_mid, cy + r_mid], fill=C_SURFACE, outline=C_EMBER, width=3)

    # Inner Dark Core
    r_inner = 240
    draw.ellipse([cx - r_inner, cy - r_inner, cx + r_inner, cy + r_inner], fill=(13, 14, 19), outline=(255, 255, 255, 40), width=1)

    # Dragon Scales Subtle Pattern in Core
    for sx in range(cx - 160, cx + 160, 40):
        for sy in range(cy - 160, cy + 160, 40):
            d = math.hypot(sx - cx, sy - cy)
            if d < 180:
                draw.arc([sx - 18, sy - 18, sx + 18, sy + 18], 0, 180, fill=(255, 255, 255, 12), width=1)

    # Monogram VP (Large, Serif, Display)
    f_mono_large = get_font('display', 190, bold=True)
    f_badge = get_font('mono', 18, bold=True)
    
    # Text shadow
    draw.text((cx - 138, cy - 138), "VP", fill=(0, 0, 0, 200), font=f_mono_large)
    draw.text((cx - 140, cy - 140), "VP", fill=C_INK, font=f_mono_large)

    # Bottom Inscription Ring Label
    badge_str = "VANDAN PATEL  ·  SWE 2026"
    draw.text((cx - 145, cy + 140), badge_str, fill=C_EMBER_LIGHT, font=f_badge)

    img.save('public/images/avatar.png', format='PNG', optimize=True)
    print("Saved public/images/avatar.png")

    # Generate App Icons from Avatar
    print("Generating App Icons (180x180, 192x192, 512x512)...")
    icon_512 = img.resize((512, 512), Image.Resampling.LANCZOS)
    icon_512.save('public/icon-512.png', format='PNG', optimize=True)

    icon_192 = img.resize((192, 192), Image.Resampling.LANCZOS)
    icon_192.save('public/icon-192.png', format='PNG', optimize=True)

    icon_180 = img.resize((180, 180), Image.Resampling.LANCZOS)
    icon_180.save('public/apple-touch-icon.png', format='PNG', optimize=True)
    print("Saved public/apple-touch-icon.png, public/icon-192.png, public/icon-512.png")


# ==============================================================================
# 7. PROJECT MOCKUP 5: FANATICS PRODUCT BUILDER API & AI (1280 x 800)
# ==============================================================================
def generate_project_fanatics():
    print("Generating Project Mockup: Fanatics Product Builder API (1280 x 800)...")
    W, H = 1280, 800
    img = Image.new('RGBA', (W, H), C_CANVAS)
    draw = ImageDraw.Draw(img)
    draw_dot_grid(draw, W, H, spacing=28, color=(255, 255, 255, 8))
    draw_radial_glow(img, 980, 260, 320, C_EMBER, max_alpha=50)
    draw_radial_glow(img, 260, 520, 260, C_CYAN, max_alpha=35)

    wx, wy, ww, wh = 48, 48, W - 96, H - 96
    f_mono = get_font('mono', 13)
    f_title = get_font('sans', 20, bold=True)
    f_head = get_font('sans', 15, bold=True)
    f_small = get_font('mono', 12)
    f_big = get_font('mono', 28, bold=True)

    draw_mac_window_header(draw, wx, wy, ww, wh, "fanatics-platform — Product Builder API & Bedrock AgentCore Copilot", f_mono)

    content_y = wy + 64

    # KPI Banner
    stat_cards = [
        {"val": "37 ms", "label": "WORST-CASE QUERY LATENCY", "color": C_ACID_GREEN},
        {"val": "82,000", "label": "STAGING RECORDS PROCESSED", "color": C_CYAN},
        {"val": "5 Endpoints", "label": "DYNAMIC OPENAPI 3.0 TOOLS", "color": C_EMBER},
        {"val": "86 / 86", "label": "PASSING TOOL INTEGRATION TESTS", "color": C_INK}
    ]
    card_w = (ww - 48 - 3 * 16) // 4
    for i, sc in enumerate(stat_cards):
        cx = wx + 24 + i * (card_w + 16)
        draw.rounded_rectangle([cx, content_y, cx + card_w, content_y + 86], radius=10, fill=C_SURFACE_ALT, outline=(255, 255, 255, 20), width=1)
        draw.text((cx + 16, content_y + 14), sc["label"], fill=C_MUTED, font=f_small)
        draw.text((cx + 16, content_y + 38), sc["val"], fill=sc["color"], font=f_big)

    # Main Architecture Pipeline Box
    pipe_y = content_y + 104
    pipe_h = wh - (pipe_y - wy) - 24
    draw.rounded_rectangle([wx + 24, pipe_y, wx + ww - 24, pipe_y + pipe_h], radius=12, fill=C_SURFACE, outline=(255, 255, 255, 25), width=1)
    
    # Left: AI Agent Copilot Interaction Stream (520px)
    ai_w = 520
    draw.rounded_rectangle([wx + 44, pipe_y + 20, wx + 44 + ai_w, pipe_y + pipe_h - 20], radius=10, fill=(13, 14, 19), outline=(255, 255, 255, 20), width=1)
    draw.text((wx + 64, pipe_y + 36), "AWS BEDROCK AGENTCORE · COPILOT FLOW", fill=C_MUTED, font=f_small)
    
    # User message
    draw.rounded_rectangle([wx + 64, pipe_y + 70, wx + 44 + ai_w - 20, pipe_y + 124], radius=8, fill=(28, 30, 42), outline=(255, 255, 255, 20), width=1)
    draw.text((wx + 80, pipe_y + 82), "Slack User Query:", fill=C_CYAN, font=f_small)
    draw.text((wx + 80, pipe_y + 100), '"What is the foil thickness spec for 2026 Chrome Refractors?"', fill=C_INK, font=f_head)

    # Tool execution call
    draw.rounded_rectangle([wx + 64, pipe_y + 138, wx + 44 + ai_w - 20, pipe_y + 220], radius=8, fill=(20, 22, 30), outline=(229, 72, 77, 100), width=1)
    draw.text((wx + 80, pipe_y + 148), "DYNAMIC TOOL CALL: GET /api/v1/specs/foil-refractor", fill=C_EMBER, font=f_small)
    draw.text((wx + 80, pipe_y + 168), "Router: Phoenix API -> RabbitMQ -> PostgreSQL Ecto query", fill=C_MUTED, font=f_small)
    draw.text((wx + 80, pipe_y + 188), "Latency: 28.4ms | OpenAPI 3.0 Schema validated | 200 OK", fill=C_ACID_GREEN, font=f_small)

    # AI Response
    draw.rounded_rectangle([wx + 64, pipe_y + 234, wx + 44 + ai_w - 20, pipe_y + 330], radius=8, fill=(24, 26, 36), outline=(255, 255, 255, 20), width=1)
    draw.text((wx + 80, pipe_y + 246), "AgentCore Response:", fill=C_ACID_GREEN, font=f_small)
    draw.text((wx + 80, pipe_y + 268), "2026 Chrome Refractors use 35pt card stock with 12-micron", fill=C_INK, font=f_small)
    draw.text((wx + 80, pipe_y + 288), "vacuum-metallized PET foil layer. Staging ID: #SPEC-84920.", fill=C_INK, font=f_small)

    # Right: Technical Stack & Live Schema Metrics
    right_x = wx + 44 + ai_w + 24
    right_w = ww - ai_w - 112
    draw.text((right_x, pipe_y + 36), "ENTERPRISE PLATFORM ARCHITECTURE", fill=C_MUTED, font=f_small)
    
    arch_items = [
        {"layer": "Distributed API Layer", "tech": "Elixir / Phoenix LiveView 1.7", "desc": "Sub-millisecond routing, zero cold starts", "color": C_CYAN},
        {"layer": "Message Bus", "tech": "RabbitMQ Event Pipeline", "desc": "Asynchronous job coordination & audit logging", "color": C_YELLOW},
        {"layer": "Database & Relational Model", "tech": "PostgreSQL 16 with Ecto Queries", "desc": "82k manufacturing specs normalized in 3NF", "color": C_ACID_GREEN},
        {"layer": "Agentic Integration", "tech": "AWS Bedrock AgentCore Runtime", "desc": "Runtime OpenAPI schema generation, no manual drift", "color": C_EMBER}
    ]
    for m, ai in enumerate(arch_items):
        ay = pipe_y + 70 + m * 80
        draw.rounded_rectangle([right_x, ay, right_x + right_w, ay + 68], radius=8, fill=C_SURFACE_ALT, outline=(255, 255, 255, 20), width=1)
        draw.text((right_x + 16, ay + 12), ai["layer"], fill=ai["color"], font=f_head)
        draw.text((right_x + 16, ay + 32), ai["tech"], fill=C_INK, font=f_small)
        draw.text((right_x + 16, ay + 48), ai["desc"], fill=C_MUTED, font=f_small)

    img.save('public/images/projects/fanatics.png', format='PNG', optimize=True)
    print("Saved public/images/projects/fanatics.png")

# ==============================================================================
# 8. PROJECT MOCKUP 6: MFP COACH LOCAL-FIRST PIPELINE (1280 x 800)
# ==============================================================================
def generate_project_mfp():
    print("Generating Project Mockup: MFP Coach (1280 x 800)...")
    W, H = 1280, 800
    img = Image.new('RGBA', (W, H), C_CANVAS)
    draw = ImageDraw.Draw(img)
    draw_dot_grid(draw, W, H, spacing=28, color=(255, 255, 255, 8))
    draw_radial_glow(img, 1000, 240, 300, C_ACID_GREEN, max_alpha=45)
    draw_radial_glow(img, 240, 520, 260, C_CYAN, max_alpha=40)

    wx, wy, ww, wh = 48, 48, W - 96, H - 96
    f_mono = get_font('mono', 13)
    f_title = get_font('sans', 20, bold=True)
    f_head = get_font('sans', 15, bold=True)
    f_small = get_font('mono', 12)
    f_big = get_font('mono', 28, bold=True)

    draw_mac_window_header(draw, wx, wy, ww, wh, "mfp-coach.local — Local-First Fitness & Apple Health Pipeline", f_mono)

    content_y = wy + 64

    # KPI Top Bar
    kpis = [
        {"val": "44 Routes", "label": "FASTAPI ANALYTICS API", "color": C_CYAN},
        {"val": "24 Metrics", "label": "APPLE HEALTH NORMALIZED", "color": C_ACID_GREEN},
        {"val": "20 Tables", "label": "RELATIONAL SQL SCHEMA", "color": C_YELLOW},
        {"val": "SHA-256", "label": "IDEMPOTENT MERGE ENGINE", "color": C_EMBER}
    ]
    card_w = (ww - 48 - 3 * 16) // 4
    for i, kp in enumerate(kpis):
        kx = wx + 24 + i * (card_w + 16)
        draw.rounded_rectangle([kx, content_y, kx + card_w, content_y + 86], radius=10, fill=C_SURFACE_ALT, outline=(255, 255, 255, 20), width=1)
        draw.text((kx + 16, content_y + 14), kp["label"], fill=C_MUTED, font=f_small)
        draw.text((kx + 16, content_y + 38), kp["val"], fill=kp["color"], font=f_big)

    # Main Grid: Health Stream Telemetry + Analysis Engine
    body_y = content_y + 104
    body_h = wh - (body_y - wy) - 24

    # Left: Ingestion & Idempotency Pipeline (480px)
    lw = 480
    draw.rounded_rectangle([wx + 24, body_y, wx + 24 + lw, body_y + body_h], radius=10, fill=C_SURFACE, outline=(255, 255, 255, 20), width=1)
    draw.text((wx + 44, body_y + 18), "APPLE WATCH SCHEDULED INGESTION PIPELINE", fill=C_MUTED, font=f_small)

    steps = [
        {"title": "iOS Shortcuts Trigger", "desc": "Nightly payload: Heart rate variability, sleep stages, active energy", "badge": "SUCCESS", "color": C_CYAN},
        {"title": "SHA-256 Record Hashing", "desc": "Idempotent merge by timestamp: Zero duplicate days counted", "badge": "VERIFIED", "color": C_ACID_GREEN},
        {"title": "FastAPI Normalization", "desc": "Maps unstructured Apple Health JSON to 20 normalized tables", "badge": "24 METRICS", "color": C_YELLOW},
        {"title": "Local Docker / PostgreSQL", "desc": "Self-hosted telemetry database completely on-device without subscription", "badge": "LOCAL", "color": C_EMBER}
    ]
    for s_idx, st in enumerate(steps):
        sy = body_y + 54 + s_idx * 94
        draw.rounded_rectangle([wx + 40, sy, wx + 24 + lw - 16, sy + 82], radius=8, fill=C_SURFACE_ALT, outline=(255, 255, 255, 15), width=1)
        draw.text((wx + 56, sy + 14), st["title"], fill=C_INK, font=f_head)
        draw.text((wx + 24 + lw - 130, sy + 14), st["badge"], fill=st["color"], font=f_small)
        draw.text((wx + 56, sy + 38), st["desc"], fill=C_MUTED, font=f_small)

    # Right: Analytics & Readiness Dashboard
    rx = wx + 24 + lw + 20
    rw = ww - lw - 68
    draw.rounded_rectangle([rx, body_y, rx + rw, body_y + body_h], radius=10, fill=C_SURFACE, outline=(255, 255, 255, 20), width=1)
    draw.text((rx + 24, body_y + 18), "PHYSIOLOGICAL READINESS & ADAPTIVE TDEE", fill=C_MUTED, font=f_small)

    # Top Metric Visual: Readiness Ring
    draw.rounded_rectangle([rx + 24, body_y + 54, rx + rw - 24, body_y + 160], radius=8, fill=C_SURFACE_ALT, outline=(255, 255, 255, 15), width=1)
    draw.text((rx + 44, body_y + 70), "COMPUTED READINESS SCORE", fill=C_MUTED, font=f_small)
    draw.text((rx + 44, body_y + 94), "88 / 100 · Optimal", fill=C_ACID_GREEN, font=f_big)
    draw.text((rx + 44, body_y + 130), "Based on 7-day HRV trend (64ms baseline) + deep sleep index (1h 42m)", fill=C_INK, font=f_small)

    # Bottom Metric Visual: Adaptive Calorie Curve
    draw.rounded_rectangle([rx + 24, body_y + 176, rx + rw - 24, body_y + body_h - 20], radius=8, fill=C_SURFACE_ALT, outline=(255, 255, 255, 15), width=1)
    draw.text((rx + 44, body_y + 194), "ADAPTIVE ENERGY EXPENDITURE (TDEE)", fill=C_MUTED, font=f_small)
    draw.text((rx + 44, body_y + 218), "2,680 kcal/day", fill=C_CYAN, font=f_big)
    draw.text((rx + 44, body_y + 254), "Dynamic calculation replacing paid subscriptions with self-hosted math", fill=C_MUTED, font=f_small)

    img.save('public/images/projects/mfp-coach.png', format='PNG', optimize=True)
    print("Saved public/images/projects/mfp-coach.png")

if __name__ == '__main__':
    generate_og_image()
    generate_project_transit()
    generate_project_server()
    generate_project_grading()
    generate_project_jobs()
    generate_project_fanatics()
    generate_project_mfp()
    generate_avatar()
    print("\nAll portfolio visual assets generated successfully!")
