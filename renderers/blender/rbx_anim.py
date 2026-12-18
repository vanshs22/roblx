"""Procedural gestures/interactions for the rigid-limb R6 characters, for actions the UAL clip set lacks (block, point, carry, give/receive, fall, turn).
Gesture = {side: (pitch_deg, spread_deg)}; pitch 0 = hanging, 90 = forward, 180 = overhead. Applied by rbx_char.arms_down(pose=...)."""
GESTURES = {
    'block': {'l': (105, 12), 'r': (105, 12)}, 'point': {'r': (88, 4)}, 'point_l': {'l': (88, 4)}, 'carry': {'l': (72, 8), 'r': (72, 8)},
    'give': {'r': (80, 6)}, 'receive': {'r': (70, 14), 'l': (70, 14)}, 'wave': {'r': (150, 25)}, 'cheer': {'l': (165, 20), 'r': (165, 20)},
    'fall': {'l': (140, 35), 'r': (140, 35)}, 'shrug': {'l': (30, 40), 'r': (30, 40)}, 'guard': {'l': (95, 6), 'r': (60, 4)},
}
CLIPS = {  # gesture -> clip that carries the body for it (legs/torso); arms come from the gesture
    'block': 'Idle_Loop', 'point': 'Idle_Loop', 'carry': 'Walk_Loop', 'give': 'Idle_Loop', 'receive': 'Idle_Loop', 'wave': 'Idle_Loop', 'cheer': 'Idle_Loop', 'fall': 'Jump_Loop', 'shrug': 'Idle_Loop', 'guard': 'Idle_Loop',
}

def pose_for(name): return GESTURES.get(name)

def yaw_at(yaw0, yaw_end, k):
    """Shortest-arc turn: yaw (deg) at progress k in 0..1 (ease in/out)."""
    d = (yaw_end - yaw0 + 180) % 360 - 180; e = k * k * (3 - 2 * k); return yaw0 + d * e
