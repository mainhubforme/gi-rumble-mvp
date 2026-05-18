#!/usr/bin/env python3
from __future__ import annotations

from pathlib import Path
from PIL import Image, ImageDraw

CANVAS = 64
UPSCALE = 5
FRAMES_PER_ANIM = 4
ANIMS = ["IDLE", "JAB", "KICK", "SLAP", "UPPERCUT", "PROJECTILE", "SHOCK", "SPIN", "BODY", "HIT"]

OUT_DIR = Path("/Users/simon/pprojects/gi-rumble-mvp/assets/sprites")
OUT_DIR.mkdir(parents=True, exist_ok=True)


def rgba(hex_color: str, alpha: int = 255):
    hex_color = hex_color.lstrip("#")
    return tuple(int(hex_color[i : i + 2], 16) for i in (0, 2, 4)) + (alpha,)


def tx(x: int, p: dict):
    cx = CANVAS // 2
    return int((x - cx) * p["sx"] + cx + p["x"])


def ty(y: int, p: dict):
    cy = CANVAS // 2
    return int((y - cy) * p["sy"] + cy + p["y"])


def rect(draw: ImageDraw.ImageDraw, x: int, y: int, w: int, h: int, color, p):
    x0, y0 = tx(x, p), ty(y, p)
    x1, y1 = tx(x + w, p), ty(y + h, p)
    draw.rectangle([x0, y0, x1, y1], fill=color)


def poly(draw: ImageDraw.ImageDraw, pts: list[tuple[int, int]], color, p):
    tpts = [(tx(x, p), ty(y, p)) for x, y in pts]
    draw.polygon(tpts, fill=color)


def ellipse(draw: ImageDraw.ImageDraw, x0: int, y0: int, x1: int, y1: int, color, p):
    draw.ellipse([tx(x0, p), ty(y0, p), tx(x1, p), ty(y1, p)], fill=color)


def pose_for(anim: str, frame: int):
    if anim == "IDLE":
        return {
            "x": [0, 0, 0, 0][frame],
            "y": [0, -1, 0, 1][frame],
            "sx": [1.0, 1.02, 1.0, 0.98][frame],
            "sy": [1.0, 0.98, 1.0, 1.02][frame],
            "blink": frame == 3,
            "front_len": [8, 9, 8, 7][frame],
            "front_y": [33, 32, 33, 34][frame],
            "back_len": [6, 6, 7, 6][frame],
            "back_y": [34, 33, 34, 35][frame],
            "kick": 0,
        }
    if anim == "JAB":
        return {
            "x": [0, 2, 8, 2][frame],
            "y": [0, -1, 0, 0][frame],
            "sx": [1.0, 1.02, 1.08, 1.0][frame],
            "sy": [1.0, 0.99, 0.97, 1.0][frame],
            "blink": False,
            "front_len": [12, 24, 42, 14][frame],
            "front_y": [33, 31, 30, 33][frame],
            "back_len": [6, 8, 9, 6][frame],
            "back_y": [34, 33, 33, 35][frame],
            "kick": [0, 0, 1, 0][frame],
            "speed_trail": frame >= 1,
        }
    if anim == "KICK":
        return {
            "x": [0, 2, 6, 1][frame],
            "y": [0, -1, 0, 0][frame],
            "sx": [1.0, 1.0, 1.04, 1.0][frame],
            "sy": [1.0, 0.98, 0.95, 1.0][frame],
            "blink": False,
            "front_len": [8, 10, 14, 8][frame],
            "front_y": [33, 36, 37, 33][frame],
            "back_len": [7, 9, 10, 7][frame],
            "back_y": [34, 34, 33, 35][frame],
            "kick": [0, 12, 24, 6][frame],
            "kick_forward": [0, 12, 24, 8][frame],
            "slash": frame >= 1,
        }
    if anim == "SLAP":
        return {
            "x": [0, 1, 4, 1][frame],
            "y": [0, -1, 1, 0][frame],
            "sx": [1.0, 1.02, 1.05, 1.0][frame],
            "sy": [1.0, 0.99, 0.98, 1.0][frame],
            "blink": False,
            "front_len": [10, 22, 36, 14][frame],
            "front_y": [33, 29, 28, 33][frame],
            "back_len": [6, 11, 14, 7][frame],
            "back_y": [34, 30, 35, 34][frame],
            "kick": [0, 1, -1, 0][frame],
            "front_mode": "slap",
            "afterimage": frame in (1, 2),
        }
    if anim == "UPPERCUT":
        return {
            "x": [0, -1, 3, 0][frame],
            "y": [2, 2, -5, 0][frame],
            "sx": [1.0, 0.96, 1.04, 1.0][frame],
            "sy": [0.95, 0.92, 1.08, 1.0][frame],
            "blink": False,
            "front_len": [8, 8, 10, 8][frame],
            "front_y": [33, 38, 15, 32][frame],
            "back_len": [6, 6, 9, 6][frame],
            "back_y": [34, 37, 31, 34][frame],
            "kick": [0, 2, 7, 0][frame],
            "front_mode": "up",
            "smash": frame >= 2,
        }
    if anim == "PROJECTILE":
        return {
            "x": [0, 1, 4, 1][frame],
            "y": [0, -1, 0, 0][frame],
            "sx": [1.0, 1.01, 1.04, 1.0][frame],
            "sy": [1.0, 1.0, 0.98, 1.0][frame],
            "blink": False,
            "front_len": [10, 17, 24, 10][frame],
            "front_y": [33, 32, 32, 33][frame],
            "back_len": [8, 13, 18, 8][frame],
            "back_y": [34, 32, 32, 34][frame],
            "kick": [0, 0, 1, 0][frame],
            "orb": frame >= 1,
            "orb_size": [0, 10, 16, 6][frame],
        }
    if anim == "SHOCK":
        return {
            "x": [0, 2, 5, 1][frame],
            "y": [0, -1, 0, 0][frame],
            "sx": [1.0, 1.01, 1.03, 1.0][frame],
            "sy": [1.0, 1.0, 0.98, 1.0][frame],
            "blink": False,
            "front_len": [10, 18, 26, 11][frame],
            "front_y": [33, 31, 31, 33][frame],
            "back_len": [7, 11, 16, 7][frame],
            "back_y": [34, 31, 31, 34][frame],
            "kick": [0, 1, 2, 0][frame],
            "shock": frame >= 1,
        }
    if anim == "SPIN":
        return {
            "x": [0, 3, -2, 1][frame],
            "y": [0, -1, 1, 0][frame],
            "sx": [1.0, 1.03, 0.97, 1.0][frame],
            "sy": [1.0, 0.96, 1.03, 1.0][frame],
            "blink": False,
            "front_len": [9, 15, 20, 11][frame],
            "front_y": [33, 30, 36, 33][frame],
            "back_len": [7, 12, 16, 7][frame],
            "back_y": [34, 30, 36, 34][frame],
            "kick": [0, 10, 18, 4][frame],
            "kick_forward": [0, 9, 15, 4][frame],
            "spin": frame >= 1,
        }
    if anim == "BODY":
        return {
            "x": [0, 4, 11, 2][frame],
            "y": [0, -1, 0, 0][frame],
            "sx": [1.0, 1.06, 1.14, 1.0][frame],
            "sy": [1.0, 0.97, 0.95, 1.0][frame],
            "blink": False,
            "front_len": [8, 10, 13, 8][frame],
            "front_y": [34, 35, 34, 34][frame],
            "back_len": [8, 10, 12, 8][frame],
            "back_y": [34, 35, 34, 34][frame],
            "kick": [0, 2, 4, 0][frame],
            "front_mode": "down",
            "back_mode": "down",
            "smash": frame >= 1,
        }
    return {
        "x": [-1, 2, -2, 0][frame],
        "y": [0, -1, 1, 0][frame],
        "sx": [1.0, 0.97, 1.03, 1.0][frame],
        "sy": [1.0, 1.05, 0.95, 1.0][frame],
        "blink": True,
        "front_len": [8, 7, 8, 8][frame],
        "front_y": [33, 35, 32, 34][frame],
        "back_len": [6, 6, 7, 6][frame],
        "back_y": [34, 35, 33, 34][frame],
        "kick": 0,
        "hurt": True,
    }


def draw_eyes(draw: ImageDraw.ImageDraw, p):
    eye = rgba("#f8fafc")
    pupil = rgba("#0f172a")
    if p.get("blink"):
        rect(draw, 24, 25, 6, 1, eye, p)
        rect(draw, 36, 25, 6, 1, eye, p)
        return
    rect(draw, 24, 22, 6, 4, eye, p)
    rect(draw, 36, 22, 6, 4, eye, p)
    rect(draw, 27, 23, 1, 2, pupil, p)
    rect(draw, 39, 23, 1, 2, pupil, p)


LIMB_STYLE_BY_ORGAN = {
    "mouth": {
        "arm_t": 4,
        "forearm_t": 4,
        "glove_w": 6,
        "glove_h": 5,
        "slap_w": 11,
        "slap_h": 8,
        "leg_w": 6,
        "leg_h": 9,
        "left_leg_x": 22,
        "right_leg_x": 35,
        "boot_w": 9,
        "arm_y_bias": -1,
        "kick_amp": 1.25,
    },
    "esophagus": {
        "arm_t": 2,
        "forearm_t": 2,
        "glove_w": 4,
        "glove_h": 4,
        "slap_w": 8,
        "slap_h": 6,
        "leg_w": 4,
        "leg_h": 13,
        "left_leg_x": 24,
        "right_leg_x": 35,
        "boot_w": 6,
        "arm_y_bias": 1,
        "kick_amp": 1.1,
    },
    "stomach": {
        "arm_t": 3,
        "forearm_t": 3,
        "glove_w": 5,
        "glove_h": 5,
        "slap_w": 10,
        "slap_h": 8,
        "leg_w": 6,
        "leg_h": 11,
        "left_leg_x": 22,
        "right_leg_x": 34,
        "boot_w": 9,
        "arm_y_bias": 1,
        "kick_amp": 1.2,
    },
    "small-intestine": {
        "arm_t": 3,
        "forearm_t": 2,
        "glove_w": 4,
        "glove_h": 4,
        "slap_w": 9,
        "slap_h": 6,
        "leg_w": 5,
        "leg_h": 11,
        "left_leg_x": 23,
        "right_leg_x": 35,
        "boot_w": 7,
        "arm_y_bias": 0,
        "kick_amp": 1.18,
    },
    "large-intestine": {
        "arm_t": 4,
        "forearm_t": 4,
        "glove_w": 6,
        "glove_h": 5,
        "slap_w": 12,
        "slap_h": 8,
        "leg_w": 6,
        "leg_h": 12,
        "left_leg_x": 21,
        "right_leg_x": 36,
        "boot_w": 10,
        "arm_y_bias": 0,
        "kick_amp": 1.22,
    },
    "liver": {
        "arm_t": 3,
        "forearm_t": 3,
        "glove_w": 5,
        "glove_h": 5,
        "slap_w": 10,
        "slap_h": 8,
        "leg_w": 5,
        "leg_h": 10,
        "left_leg_x": 23,
        "right_leg_x": 35,
        "boot_w": 8,
        "arm_y_bias": -1,
        "kick_amp": 1.2,
    },
    "pancreas": {
        "arm_t": 3,
        "forearm_t": 2,
        "glove_w": 5,
        "glove_h": 4,
        "slap_w": 10,
        "slap_h": 7,
        "leg_w": 5,
        "leg_h": 9,
        "left_leg_x": 20,
        "right_leg_x": 37,
        "boot_w": 8,
        "arm_y_bias": 2,
        "kick_amp": 1.45,
    },
    "gallbladder": {
        "arm_t": 2,
        "forearm_t": 2,
        "glove_w": 4,
        "glove_h": 4,
        "slap_w": 8,
        "slap_h": 6,
        "leg_w": 4,
        "leg_h": 12,
        "left_leg_x": 25,
        "right_leg_x": 34,
        "boot_w": 6,
        "right_leg_delta": -2,
        "arm_y_bias": 1,
        "kick_amp": 1.16,
    },
}


def get_limb_style(organ: str):
    base = {
        "arm_t": 3,
        "forearm_t": 3,
        "glove_w": 5,
        "glove_h": 5,
        "slap_w": 9,
        "slap_h": 7,
        "leg_w": 6,
        "leg_h": 10,
        "left_leg_x": 23,
        "right_leg_x": 34,
        "boot_w": 9,
        "right_leg_delta": 0,
        "arm_y_bias": 0,
        "kick_amp": 1.0,
    }
    base.update(LIMB_STYLE_BY_ORGAN.get(organ, {}))
    return base


def draw_limbs(draw: ImageDraw.ImageDraw, pal: dict, p: dict, organ: str):
    limb = rgba(pal["limb"])
    limb_dark = rgba(pal["outline"])
    glove = rgba(pal["glove"])
    boot = rgba(pal["boot"])
    outline = rgba(pal["outline"])
    joint = rgba(pal["highlight"])
    style = get_limb_style(organ)

    back_arm_len = p.get("back_len", 6)
    back_arm_y = p.get("back_y", 34) + style["arm_y_bias"]
    front_arm_len = p.get("front_len", 8)
    front_arm_y = p.get("front_y", 33) + style["arm_y_bias"]
    front_mode = p.get("front_mode", "h")
    back_mode = p.get("back_mode", "h")
    arm_t = max(2, int(style["arm_t"]))
    forearm_t = max(2, int(style["forearm_t"]))
    glove_w = max(4, int(style["glove_w"]))
    glove_h = max(4, int(style["glove_h"]))
    slap_w = max(glove_w + 2, int(style["slap_w"]))
    slap_h = max(glove_h + 1, int(style["slap_h"]))
    back_shoulder_x = 18
    front_shoulder_x = 44

    # Back arm
    if back_mode == "up":
        rect(draw, back_shoulder_x, back_arm_y - 14, arm_t, 14, limb_dark, p)
        rect(draw, back_shoulder_x - 1, back_arm_y - 17, glove_w, glove_h, glove, p)
    elif back_mode == "down":
        rect(draw, back_shoulder_x, back_arm_y, arm_t, 11, limb_dark, p)
        rect(draw, back_shoulder_x - 1, back_arm_y + 10, glove_w, glove_h, glove, p)
    else:
        upper = max(3, back_arm_len // 2)
        elbow_x = back_shoulder_x - upper
        rect(draw, back_shoulder_x - back_arm_len, back_arm_y + 1, upper, arm_t, limb_dark, p)
        rect(draw, elbow_x - 3, back_arm_y, upper, forearm_t, limb_dark, p)
        rect(draw, back_shoulder_x - back_arm_len - glove_w + 2, back_arm_y - 1, glove_w, glove_h, glove, p)

    # Front arm
    if front_mode == "up":
        rect(draw, front_shoulder_x, front_arm_y - 15, arm_t, 15, limb, p)
        rect(draw, front_shoulder_x - 1, front_arm_y - 18, glove_w, glove_h, glove, p)
    elif front_mode == "down":
        rect(draw, front_shoulder_x, front_arm_y, arm_t, 12, limb, p)
        rect(draw, front_shoulder_x - 1, front_arm_y + 11, glove_w, glove_h, glove, p)
    elif front_mode == "slap":
        upper = max(4, front_arm_len // 2)
        elbow_front = front_shoulder_x + upper
        rect(draw, front_shoulder_x, front_arm_y + 1, upper, arm_t + 1, limb, p)
        rect(draw, elbow_front, front_arm_y, upper, forearm_t + 1, limb, p)
        rect(draw, front_shoulder_x + front_arm_len, front_arm_y - 3, slap_w, slap_h, glove, p)
    else:
        upper = max(4, front_arm_len // 2)
        elbow_front = front_shoulder_x + upper
        rect(draw, front_shoulder_x, front_arm_y + 1, upper, arm_t + 1, limb, p)
        rect(draw, elbow_front, front_arm_y, upper, forearm_t, limb, p)
        rect(draw, front_shoulder_x + front_arm_len, front_arm_y - 2, glove_w, glove_h + 1, glove, p)

    # Shoulder joints anchor arms to body for clearer motion reads.
    ellipse(draw, back_shoulder_x - 1, back_arm_y - 1, back_shoulder_x + 3, back_arm_y + 3, limb_dark, p)
    ellipse(draw, back_shoulder_x, back_arm_y, back_shoulder_x + 2, back_arm_y + 2, joint, p)
    ellipse(draw, front_shoulder_x - 1, front_arm_y - 1, front_shoulder_x + 3, front_arm_y + 3, outline, p)
    ellipse(draw, front_shoulder_x, front_arm_y, front_shoulder_x + 2, front_arm_y + 2, joint, p)

    kick = int(round(p.get("kick", 0) * style["kick_amp"]))
    leg_w = max(3, int(style["leg_w"]))
    left_leg_h = max(8, int(style["leg_h"]))
    right_leg_h = max(8, int(style["leg_h"] + style["right_leg_delta"]))
    leg_y = 46
    left_leg_x = int(style["left_leg_x"])
    right_leg_x = int(style["right_leg_x"])
    boot_w = max(6, int(style["boot_w"]))

    rect(draw, left_leg_x, leg_y, leg_w, left_leg_h, limb, p)
    rect(draw, left_leg_x - 1, leg_y + left_leg_h - 1, boot_w, 3, boot, p)

    rect(draw, right_leg_x, leg_y, leg_w, right_leg_h + max(kick, 0), limb, p)
    rect(draw, right_leg_x - 1, leg_y + right_leg_h + max(kick, 0) - 1, boot_w + 1, 3, boot, p)
    rect(draw, left_leg_x + 1, leg_y + 3, max(1, leg_w - 2), 2, joint, p)
    rect(draw, right_leg_x + 1, leg_y + 3 + max(0, kick // 2), max(1, leg_w - 2), 2, joint, p)

    if kick < 0:
        rect(draw, right_leg_x, leg_y + abs(kick), leg_w, max(5, right_leg_h - abs(kick)), limb, p)

    kick_forward = p.get("kick_forward", 0)
    if kick_forward > 0:
        kick_forward += 3 if p.get("anim") == "KICK" else 0
        kick_forward += 2 if p.get("anim") == "SPIN" else 0
        kick_y = 52 + max(0, kick - 8)
        rect(draw, right_leg_x + leg_w, kick_y, kick_forward, arm_t + 1, limb, p)
        rect(draw, right_leg_x + leg_w + kick_forward, kick_y - 1, boot_w, glove_h + 1, boot, p)

    rect(draw, left_leg_x - 1, leg_y, 1, left_leg_h + 2, outline, p)
    rect(draw, right_leg_x + leg_w, leg_y, 1, right_leg_h + max(kick, 0) + 2, outline, p)


def draw_effects(draw: ImageDraw.ImageDraw, pal: dict, p: dict):
    fx = rgba(pal["effect"])
    fx2 = rgba(pal["effect2"])
    fx_soft = rgba(pal["effect"], 118)
    fx_soft2 = rgba(pal["effect2"], 118)

    front_len = int(p.get("front_len", 8))
    front_y = int(p.get("front_y", 33))
    front_mode = p.get("front_mode", "h")
    hand_x = 44 + front_len + (7 if front_mode == "slap" else 4)
    if front_mode == "up":
        hand_y = front_y - 13
    elif front_mode == "down":
        hand_y = front_y + 13
    else:
        hand_y = front_y + 1

    kick = int(p.get("kick", 0))
    kick_forward = int(p.get("kick_forward", 0))
    foot_x = 43 + max(0, kick_forward) + 8
    foot_y = 53 + max(0, kick - 8)
    center_x = 32
    center_y = 31

    if p.get("speed_trail"):
        rect(draw, hand_x - 22, hand_y - 1, 8, 2, fx_soft, p)
        rect(draw, hand_x - 16, hand_y + 1, 6, 2, fx_soft2, p)
    if p.get("smash"):
        poly(
            draw,
            [
                (hand_x - 6, hand_y - 7),
                (hand_x - 2, hand_y - 2),
                (hand_x + 4, hand_y - 8),
                (hand_x + 1, hand_y - 1),
                (hand_x + 8, hand_y + 4),
                (hand_x, hand_y + 3),
                (hand_x - 2, hand_y + 9),
                (hand_x - 4, hand_y + 2),
                (hand_x - 10, hand_y + 4),
                (hand_x - 5, hand_y - 1),
            ],
            fx,
            p,
        )
        rect(draw, hand_x - 1, hand_y - 4, 2, 8, fx2, p)
    if p.get("orb"):
        s = p.get("orb_size", 4)
        ox = hand_x + 4
        oy = hand_y - max(2, s // 3)
        ellipse(draw, ox, oy, ox + s, oy + s, fx2, p)
        ellipse(draw, ox + 1, oy + 1, ox + max(2, s - 1), oy + max(2, s - 1), fx, p)
    if p.get("afterimage"):
        ghost = rgba(pal["base2"], 96)
        ellipse(draw, 14, 17, 50, 42, ghost, p)
    if p.get("slash"):
        poly(
            draw,
            [
                (foot_x - 8, foot_y - 10),
                (foot_x, foot_y - 16),
                (foot_x + 8, foot_y - 14),
                (foot_x + 1, foot_y - 8),
                (foot_x + 9, foot_y - 1),
                (foot_x - 2, foot_y - 2),
            ],
            fx2,
            p,
        )
        rect(draw, foot_x - 1, foot_y - 13, 3, 10, fx, p)
    if p.get("shock"):
        poly(
            draw,
            [
                (hand_x - 3, hand_y - 12),
                (hand_x + 1, hand_y - 12),
                (hand_x - 1, hand_y - 6),
                (hand_x + 4, hand_y - 6),
                (hand_x - 2, hand_y + 1),
                (hand_x + 3, hand_y + 1),
                (hand_x - 2, hand_y + 9),
            ],
            fx,
            p,
        )
        rect(draw, hand_x, hand_y - 10, 2, 16, fx2, p)
    if p.get("spin"):
        ellipse(draw, center_x - 20, center_y - 16, center_x + 20, center_y + 17, fx_soft2, p)
        ellipse(draw, center_x - 16, center_y - 12, center_x + 16, center_y + 13, rgba(pal["bg"], 220), p)
        rect(draw, center_x - 18, center_y - 13, 6, 2, fx_soft, p)
        rect(draw, center_x + 12, center_y - 13, 6, 2, fx_soft, p)
        rect(draw, center_x - 18, center_y + 10, 6, 2, fx_soft, p)
        rect(draw, center_x + 12, center_y + 10, 6, 2, fx_soft, p)


def tint_hit(img: Image.Image):
    overlay = Image.new("RGBA", img.size, (255, 82, 82, 88))
    return Image.alpha_composite(img, overlay)


def draw_organ_body(draw: ImageDraw.ImageDraw, organ: str, pal: dict, p: dict):
    o = rgba(pal["outline"])
    b = rgba(pal["base"])
    b2 = rgba(pal["base2"])
    hi = rgba(pal["highlight"])
    bg = rgba(pal.get("bg", "#223247"))

    if organ == "mouth":
        poly(draw, [(8, 25), (14, 18), (50, 18), (56, 25), (56, 40), (50, 47), (14, 47), (8, 40)], o, p)
        poly(draw, [(10, 26), (16, 20), (48, 20), (54, 26), (54, 39), (48, 45), (16, 45), (10, 39)], b, p)
        rect(draw, 14, 29, 36, 7, b2, p)
        rect(draw, 15, 27, 34, 2, hi, p)
        rect(draw, 16, 30, 8, 3, rgba(pal["teeth"]), p)
        rect(draw, 40, 30, 8, 3, rgba(pal["teeth"]), p)
        rect(draw, 24, 34, 16, 2, hi, p)
        rect(draw, 26, 37, 12, 2, rgba(pal["outline"]), p)
    elif organ == "esophagus":
        rect(draw, 22, 6, 20, 5, o, p)
        rect(draw, 24, 10, 16, 41, o, p)
        rect(draw, 26, 12, 12, 37, b, p)
        rect(draw, 29, 13, 6, 35, b2, p)
        rect(draw, 23, 49, 18, 4, o, p)
        for y in (15, 20, 25, 30, 35, 40, 45):
            rect(draw, 28, y, 8, 1, hi, p)
    elif organ == "stomach":
        poly(
            draw,
            [(20, 6), (30, 5), (40, 8), (47, 14), (50, 22), (50, 33), (46, 44), (40, 52), (31, 57), (23, 56), (17, 50), (14, 42), (13, 31), (13, 20), (16, 11)],
            o,
            p,
        )
        poly(
            draw,
            [(22, 8), (30, 7), (39, 10), (45, 15), (47, 22), (47, 32), (44, 41), (38, 48), (31, 52), (24, 51), (19, 46), (17, 39), (16, 30), (16, 21), (18, 13)],
            b,
            p,
        )
        poly(
            draw,
            [(24, 11), (30, 10), (37, 12), (41, 17), (43, 23), (43, 31), (40, 38), (35, 43), (30, 46), (25, 45), (22, 41), (20, 35), (19, 29), (19, 22), (21, 16)],
            b2,
            p,
        )
        rect(draw, 16, 1, 6, 10, o, p)
        rect(draw, 17, 3, 4, 8, b2, p)
        poly(draw, [(15, 42), (10, 47), (8, 55), (11, 58), (15, 55), (19, 49)], o, p)
        poly(draw, [(16, 43), (12, 48), (11, 54), (13, 56), (16, 53), (19, 48)], b, p)
        rect(draw, 27, 24, 12, 2, hi, p)
        rect(draw, 24, 34, 16, 2, hi, p)
    elif organ == "small-intestine":
        loops = [(10, 12, 27, 28), (24, 11, 42, 28), (37, 13, 54, 30), (13, 24, 31, 41), (27, 24, 45, 41), (12, 36, 29, 52), (26, 36, 44, 53), (39, 34, 55, 50)]
        for ring in loops:
            ellipse(draw, *ring, o, p)
        loops_fill = [(12, 14, 25, 26), (26, 13, 40, 26), (39, 15, 52, 28), (15, 26, 29, 39), (29, 26, 43, 39), (14, 38, 27, 50), (28, 38, 42, 51), (41, 36, 53, 48)]
        for ring in loops_fill:
            ellipse(draw, *ring, b, p)
        rect(draw, 20, 20, 22, 12, bg, p)
        rect(draw, 20, 19, 22, 2, b2, p)
        rect(draw, 22, 27, 18, 2, hi, p)
    elif organ == "large-intestine":
        poly(draw, [(8, 11), (56, 11), (56, 22), (47, 22), (47, 40), (39, 40), (39, 52), (25, 52), (25, 40), (17, 40), (17, 22), (8, 22)], o, p)
        poly(draw, [(10, 13), (54, 13), (54, 20), (45, 20), (45, 38), (37, 38), (37, 50), (27, 50), (27, 38), (19, 38), (19, 20), (10, 20)], b, p)
        rect(draw, 21, 23, 22, 14, bg, p)
        rect(draw, 13, 15, 8, 2, b2, p)
        rect(draw, 25, 15, 8, 2, b2, p)
        rect(draw, 37, 15, 8, 2, b2, p)
        rect(draw, 47, 23, 2, 8, b2, p)
        rect(draw, 15, 24, 2, 8, b2, p)
        rect(draw, 29, 44, 6, 4, b2, p)
        rect(draw, 24, 40, 16, 2, hi, p)
    elif organ == "liver":
        poly(draw, [(6, 33), (10, 22), (19, 14), (31, 10), (45, 11), (56, 16), (59, 24), (56, 33), (46, 40), (33, 45), (21, 47), (12, 44)], o, p)
        poly(draw, [(8, 33), (12, 23), (20, 16), (31, 12), (44, 13), (54, 17), (56, 24), (54, 32), (45, 38), (33, 42), (22, 44), (14, 41)], b, p)
        poly(draw, [(11, 32), (15, 24), (22, 18), (32, 15), (43, 16), (51, 20), (53, 25), (51, 31), (43, 36), (33, 39), (23, 40), (16, 38)], b2, p)
        rect(draw, 36, 16, 2, 20, o, p)
        rect(draw, 18, 26, 20, 2, hi, p)
        rect(draw, 26, 34, 14, 2, hi, p)
    elif organ == "pancreas":
        poly(draw, [(4, 34), (7, 27), (13, 22), (21, 20), (32, 18), (44, 17), (53, 18), (60, 21), (62, 25), (62, 30), (59, 34), (51, 38), (39, 40), (27, 42), (16, 43), (8, 41), (5, 38)], o, p)
        poly(draw, [(6, 34), (9, 28), (15, 24), (22, 22), (33, 20), (43, 19), (52, 20), (58, 22), (60, 25), (60, 29), (57, 33), (50, 36), (39, 38), (28, 40), (17, 41), (10, 39), (7, 37)], b, p)
        rect(draw, 12, 30, 46, 3, b2, p)
        rect(draw, 16, 25, 34, 2, hi, p)
        rect(draw, 22, 35, 28, 2, hi, p)
        rect(draw, 9, 33, 4, 4, b2, p)
    elif organ == "gallbladder":
        poly(draw, [(15, 24), (19, 17), (26, 13), (34, 12), (41, 15), (45, 21), (46, 28), (42, 35), (35, 40), (27, 41), (20, 38), (16, 31)], o, p)
        poly(draw, [(17, 24), (21, 18), (27, 15), (34, 14), (39, 16), (42, 21), (43, 27), (40, 33), (34, 37), (27, 38), (22, 35), (18, 30)], b, p)
        rect(draw, 38, 26, 16, 3, o, p)
        rect(draw, 53, 27, 2, 19, o, p)
        rect(draw, 53, 44, 2, 9, b2, p)
        rect(draw, 24, 22, 11, 2, hi, p)

    draw_eyes(draw, p)


def draw_organ_texture(draw: ImageDraw.ImageDraw, organ: str, pal: dict, p: dict):
    shade = rgba(pal["outline"], 110)
    shine = rgba(pal["highlight"], 145)
    mid = rgba(pal["base2"], 135)

    if organ == "liver":
        rect(draw, 18, 20, 4, 2, shade, p)
        rect(draw, 25, 30, 5, 2, mid, p)
        rect(draw, 38, 27, 5, 2, shade, p)
        rect(draw, 30, 18, 8, 1, shine, p)
    elif organ == "stomach":
        rect(draw, 24, 20, 4, 2, shade, p)
        rect(draw, 32, 28, 4, 2, mid, p)
        rect(draw, 22, 36, 6, 2, shade, p)
        rect(draw, 30, 16, 8, 1, shine, p)
    elif organ == "pancreas":
        rect(draw, 16, 27, 6, 1, shade, p)
        rect(draw, 30, 24, 8, 1, mid, p)
        rect(draw, 45, 29, 7, 1, shade, p)
        rect(draw, 22, 22, 10, 1, shine, p)
    elif organ == "gallbladder":
        rect(draw, 24, 18, 4, 2, shade, p)
        rect(draw, 31, 24, 4, 2, mid, p)
        rect(draw, 21, 30, 5, 2, shade, p)
        rect(draw, 25, 16, 8, 1, shine, p)
    elif organ == "small-intestine":
        rect(draw, 20, 21, 6, 1, shade, p)
        rect(draw, 34, 22, 5, 1, mid, p)
        rect(draw, 24, 33, 7, 1, shade, p)
        rect(draw, 22, 18, 10, 1, shine, p)
    elif organ == "large-intestine":
        rect(draw, 14, 17, 6, 1, shade, p)
        rect(draw, 40, 17, 6, 1, mid, p)
        rect(draw, 29, 44, 5, 1, shade, p)
        rect(draw, 24, 23, 12, 1, shine, p)
    elif organ == "mouth":
        rect(draw, 17, 24, 8, 1, shine, p)
        rect(draw, 39, 24, 8, 1, shine, p)
        rect(draw, 24, 36, 16, 1, mid, p)
    elif organ == "esophagus":
        for y in (17, 23, 29, 35, 41):
            rect(draw, 28, y, 8, 1, shine if y % 2 else shade, p)


def make_frame(organ: str, pal: dict, anim: str, frame: int) -> Image.Image:
    p = pose_for(anim, frame)
    p["anim"] = anim
    img = Image.new("RGBA", (CANVAS, CANVAS), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    draw_effects(draw, pal, p)
    draw_organ_body(draw, organ, pal, p)
    draw_organ_texture(draw, organ, pal, p)
    draw_limbs(draw, pal, p, organ)

    if p.get("hurt"):
        img = tint_hit(img)

    return img


def upscale(img: Image.Image) -> Image.Image:
    return img.resize((img.width * UPSCALE, img.height * UPSCALE), Image.Resampling.NEAREST)


def build_sheet(organ: str, pal: dict):
    frame_px = CANVAS * UPSCALE
    sheet = Image.new("RGBA", (frame_px * FRAMES_PER_ANIM, frame_px * len(ANIMS)), (0, 0, 0, 0))

    for row, anim in enumerate(ANIMS):
        for frame in range(FRAMES_PER_ANIM):
            img = make_frame(organ, pal, anim, frame)
            big = upscale(img)
            sheet.paste(big, (frame * frame_px, row * frame_px), big)

    sheet.save(OUT_DIR / f"{organ}.png")


ORGANS = {
    "mouth": {
        "outline": "#4a1630",
        "base": "#d63f70",
        "base2": "#f06d94",
        "highlight": "#fbc5d8",
        "teeth": "#fff8fb",
        "effect": "#ff5a7f",
        "effect2": "#ff8fab",
        "limb": "#a64b67",
        "glove": "#ffe8ef",
        "boot": "#5d122f",
        "bg": "#223247",
    },
    "esophagus": {
        "outline": "#5a2437",
        "base": "#c86b8f",
        "base2": "#e79ab6",
        "highlight": "#f8cade",
        "effect": "#ff8c6a",
        "effect2": "#ffc857",
        "limb": "#8a4d6b",
        "glove": "#fff0f5",
        "boot": "#462434",
        "bg": "#223247",
    },
    "stomach": {
        "outline": "#5a2b1f",
        "base": "#d87a66",
        "base2": "#efac9b",
        "highlight": "#ffdccc",
        "effect": "#ff7f51",
        "effect2": "#f94144",
        "limb": "#b45f48",
        "glove": "#fff3e8",
        "boot": "#4d2618",
        "bg": "#223247",
    },
    "small-intestine": {
        "outline": "#5b2730",
        "base": "#d98896",
        "base2": "#efacb8",
        "highlight": "#ffe2e8",
        "effect": "#ffd166",
        "effect2": "#f7b801",
        "limb": "#b36b78",
        "glove": "#fff1f4",
        "boot": "#5a2630",
        "bg": "#223247",
    },
    "large-intestine": {
        "outline": "#5a2a2a",
        "base": "#c86f6f",
        "base2": "#e39b9b",
        "highlight": "#ffd7cf",
        "effect": "#9ef01a",
        "effect2": "#70e000",
        "limb": "#a55d5d",
        "glove": "#fff2ed",
        "boot": "#592d2d",
        "bg": "#223247",
    },
    "liver": {
        "outline": "#2a0f57",
        "base": "#7a4ed9",
        "base2": "#9a75ea",
        "highlight": "#dfd0ff",
        "effect": "#c084fc",
        "effect2": "#7c3aed",
        "limb": "#6d4ac7",
        "glove": "#f3e8ff",
        "boot": "#3b1d75",
        "bg": "#223247",
    },
    "pancreas": {
        "outline": "#674812",
        "base": "#f0c85b",
        "base2": "#ffd878",
        "highlight": "#fff0bd",
        "effect": "#f8961e",
        "effect2": "#f9c74f",
        "limb": "#d9b24b",
        "glove": "#fff5d6",
        "boot": "#6a4c0f",
        "bg": "#223247",
    },
    "gallbladder": {
        "outline": "#1e3d2d",
        "base": "#5a9a68",
        "base2": "#84b88a",
        "highlight": "#c8e9cc",
        "effect": "#84cc16",
        "effect2": "#a3e635",
        "limb": "#4e845d",
        "glove": "#ecffe9",
        "boot": "#1d3b2b",
        "bg": "#223247",
    },
}


def main():
    for organ, palette in ORGANS.items():
        build_sheet(organ, palette)
    print(f"Generated {len(ORGANS)} sprite sheets in {OUT_DIR}")


if __name__ == "__main__":
    main()
