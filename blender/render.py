"""
Procedural 3D illustrations for Thinkprint, rendered with Blender (Cycles, CPU).
Every asset is built from primitives in this script; no downloaded models or textures.

Usage:  blenv/bin/python blender/render.py <scene> <out.png> [samples] [width] [height]
Scenes: hero, gamblers, representativeness, equiprobability, small_numbers, base_rate, conjunction
Renders have a transparent background; a shadow-catcher floor keeps soft contact shadows.
"""
import math
import random
import sys

import bpy
from mathutils import Vector

scene_name = sys.argv[1]
out_path = sys.argv[2]
samples = int(sys.argv[3]) if len(sys.argv) > 3 else 96
W = int(sys.argv[4]) if len(sys.argv) > 4 else 900
H = int(sys.argv[5]) if len(sys.argv) > 5 else 900

random.seed(7)

# ---------------------------------------------------------------- scene setup
bpy.ops.wm.read_factory_settings(use_empty=True)
scn = bpy.context.scene
scn.render.engine = 'CYCLES'
scn.cycles.device = 'CPU'
scn.cycles.samples = samples
scn.cycles.use_denoising = True
scn.cycles.max_bounces = 10
scn.cycles.transmission_bounces = 10
scn.cycles.glossy_bounces = 6
scn.render.film_transparent = True
scn.render.resolution_x = W
scn.render.resolution_y = H
scn.render.resolution_percentage = 100
scn.render.image_settings.file_format = 'PNG'
scn.render.image_settings.color_mode = 'RGBA'
scn.view_settings.view_transform = 'AgX'
scn.view_settings.look = 'AgX - Medium High Contrast'

world = bpy.data.worlds.new('World')
scn.world = world
world.use_nodes = True
bg = world.node_tree.nodes['Background']
bg.inputs['Strength'].default_value = 1.0
# Studio environment for reflections: bright soft top, royal-blue horizon, deep navy below.
_nt = world.node_tree
_tc = _nt.nodes.new('ShaderNodeTexCoord')
_sep = _nt.nodes.new('ShaderNodeSeparateXYZ')
_ramp = _nt.nodes.new('ShaderNodeValToRGB')
_nt.links.new(_tc.outputs['Generated'], _sep.inputs[0])
_nt.links.new(_sep.outputs['Z'], _ramp.inputs['Fac'])
_e = _ramp.color_ramp.elements
_e[0].position = 0.42
_e[0].color = (0.004, 0.012, 0.08, 1)
_e[1].position = 0.75
_e[1].color = (0.9, 0.95, 1.0, 1)
_mid = _e.new(0.52)
_mid.color = (0.02, 0.12, 0.55, 1)
_nt.links.new(_ramp.outputs['Color'], bg.inputs['Color'])


def hexcol(h, a=1.0):
    h = h.lstrip('#')
    srgb = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    lin = [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in srgb]
    return (*lin, a)


def mat_principled(name, color, metallic=0.0, rough=0.4, coat=0.0, transmission=0.0, ior=1.45, emission=None, estrength=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = hexcol(color)
    p.inputs['Metallic'].default_value = metallic
    p.inputs['Roughness'].default_value = rough
    p.inputs['Coat Weight'].default_value = coat
    p.inputs['Transmission Weight'].default_value = transmission
    p.inputs['IOR'].default_value = ior
    if emission:
        p.inputs['Emission Color'].default_value = hexcol(emission)
        p.inputs['Emission Strength'].default_value = estrength
    return m


def add_roughness_noise(m, scale=60.0, lo=0.12, hi=0.28):
    """Micro-variation in roughness: fingerprints and wear, so metal doesn't look CG-perfect."""
    nt = m.node_tree
    p = nt.nodes['Principled BSDF']
    noise = nt.nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value = scale
    noise.inputs['Detail'].default_value = 8
    ramp = nt.nodes.new('ShaderNodeMapRange')
    ramp.inputs['To Min'].default_value = lo
    ramp.inputs['To Max'].default_value = hi
    nt.links.new(noise.outputs['Fac'], ramp.inputs['Value'])
    nt.links.new(ramp.outputs['Result'], p.inputs['Roughness'])


def shade_smooth(obj):
    for poly in obj.data.polygons:
        poly.use_smooth = True


def floor(z=0.0, size=40):
    bpy.ops.mesh.primitive_plane_add(size=size, location=(0, 0, z))
    f = bpy.context.active_object
    f.is_shadow_catcher = True
    f.data.materials.append(mat_principled('floor', '#0E2282', rough=0.3))
    return f


def area_light(loc, target, energy, color, size):
    bpy.ops.object.light_add(type='AREA', location=loc)
    l = bpy.context.active_object
    l.data.energy = energy
    l.data.color = hexcol(color)[:3]
    l.data.size = size
    d = Vector(target) - Vector(loc)
    l.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    return l


def camera(loc, target, lens=70):
    bpy.ops.object.camera_add(location=loc)
    c = bpy.context.active_object
    d = Vector(target) - Vector(loc)
    c.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    c.data.lens = lens
    c.data.dof.use_dof = True
    c.data.dof.focus_distance = d.length
    c.data.dof.aperture_fstop = 5.6
    scn.camera = c
    return c


def studio(key=900, rim=700, fill=250):
    area_light((-4, -5, 6), (0, 0, 0.3), key, '#FFFFFF', 5)
    area_light((5, 4, 3.5), (0, 0, 0.5), rim, '#38BDF8', 3)
    area_light((-6, 3, 2.5), (0, 0, 0.5), rim * 0.8, '#1F7BEA', 3)
    area_light((3, -6, 1.5), (0, 0, 0.5), fill, '#DCE8FF', 6)


# ---------------------------------------------------------------- assets
COIN_R = 1.0
COIN_T = 0.14


def coin(name, loc, rot=(0, 0, 0), face_letter='H', metal=None):
    """Nickel coin: bevelled disc, raised rim, reeded edge and an embossed letter on each face."""
    metal = metal or COIN_METAL
    bpy.ops.mesh.primitive_cylinder_add(vertices=160, radius=COIN_R, depth=COIN_T, location=(0, 0, 0))
    body = bpy.context.active_object
    body.name = name
    bev = body.modifiers.new('bev', 'BEVEL')
    bev.width = 0.02
    bev.segments = 4
    bev.limit_method = 'ANGLE'
    shade_smooth(body)
    body.data.materials.append(metal)
    parts = [body]
    # raised rim rings on both faces
    for s in (1, -1):
        bpy.ops.mesh.primitive_torus_add(major_radius=COIN_R * 0.9, minor_radius=0.03, major_segments=160, minor_segments=16,
                                         location=(0, 0, s * COIN_T / 2))
        ring = bpy.context.active_object
        ring.scale.z = 0.6
        shade_smooth(ring)
        ring.data.materials.append(metal)
        parts.append(ring)
        # embossed letter
        bpy.ops.object.text_add(location=(0, 0, s * (COIN_T / 2 - 0.005)))
        t = bpy.context.active_object
        t.data.body = face_letter if s == 1 else 'T'
        t.data.align_x = 'CENTER'
        t.data.align_y = 'CENTER'
        t.data.size = 1.1
        t.data.extrude = 0.025
        t.data.bevel_depth = 0.008
        t.data.bevel_resolution = 3
        if s == -1:
            t.rotation_euler = (math.pi, 0, 0)
        t.data.materials.append(metal)
        parts.append(t)
    # reeded edge: thin ridges around the rim
    n = 90
    for i in range(n):
        a = 2 * math.pi * i / n
        bpy.ops.mesh.primitive_cube_add(size=1, location=(math.cos(a) * (COIN_R + 0.004), math.sin(a) * (COIN_R + 0.004), 0))
        r = bpy.context.active_object
        r.scale = (0.012, 0.012, COIN_T * 0.42)
        r.rotation_euler = (0, 0, a)
        r.data.materials.append(metal)
        parts.append(r)
    # join into one object
    bpy.ops.object.select_all(action='DESELECT')
    for p in parts:
        if p.type == 'FONT':
            bpy.context.view_layer.objects.active = p
            p.select_set(True)
            bpy.ops.object.convert(target='MESH')
            p.select_set(False)
    for p in parts:
        p.select_set(True)
    bpy.context.view_layer.objects.active = body
    bpy.ops.object.join()
    body.location = loc
    body.rotation_euler = rot
    return body


def rounded_die(name, loc, rot, size=1.0, color='#FFFFFF', pip='#0B1B3F'):
    bpy.ops.mesh.primitive_cube_add(size=size, location=(0, 0, 0))
    d = bpy.context.active_object
    d.name = name
    bev = d.modifiers.new('bev', 'BEVEL')
    bev.width = size * 0.14
    bev.segments = 8
    pips_layout = {
        1: [(0, 0)],
        2: [(-1, -1), (1, 1)],
        3: [(-1, -1), (0, 0), (1, 1)],
        4: [(-1, -1), (-1, 1), (1, -1), (1, 1)],
        5: [(-1, -1), (-1, 1), (0, 0), (1, -1), (1, 1)],
        6: [(-1, -1), (-1, 0), (-1, 1), (1, -1), (1, 0), (1, 1)],
    }
    faces = {1: ((0, 0, 1), 'z'), 6: ((0, 0, -1), 'z'), 2: ((1, 0, 0), 'x'), 5: ((-1, 0, 0), 'x'), 3: ((0, 1, 0), 'y'), 4: ((0, -1, 0), 'y')}
    pip_mat = mat_principled('pip', pip, rough=0.35, coat=0.6)
    off = size * 0.26
    cutters = []
    for value, (normal, axis) in faces.items():
        for (u, v) in pips_layout[value]:
            if axis == 'z':
                p = (u * off, v * off, normal[2] * size / 2)
            elif axis == 'x':
                p = (normal[0] * size / 2, u * off, v * off)
            else:
                p = (u * off, normal[1] * size / 2, v * off)
            bpy.ops.mesh.primitive_uv_sphere_add(radius=size * 0.085, segments=32, ring_count=16, location=p)
            c = bpy.context.active_object
            c.data.materials.append(pip_mat)
            cutters.append(c)
    bpy.ops.object.select_all(action='DESELECT')
    for c in cutters:
        c.select_set(True)
    bpy.context.view_layer.objects.active = cutters[0]
    bpy.ops.object.join()
    cutter = bpy.context.active_object
    boo = d.modifiers.new('pips', 'BOOLEAN')
    boo.operation = 'DIFFERENCE'
    boo.object = cutter
    boo.solver = 'EXACT'
    boo.material_mode = 'TRANSFER'
    cutter.hide_render = True
    cutter.display_type = 'WIRE'
    shade_smooth(d)
    d.data.materials.append(mat_principled('die', color, rough=0.18, coat=1.0))
    cutter.parent = d
    d.location = loc
    d.rotation_euler = rot
    return d


def ball(loc, r, color, rough=0.12, coat=1.0):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=48, ring_count=24, location=loc)
    b = bpy.context.active_object
    shade_smooth(b)
    b.data.materials.append(mat_principled('ball' + color, color, rough=rough, coat=coat))
    return b


GLASS = None


def glass_mat():
    global GLASS
    if GLASS is None:
        GLASS = mat_principled('glass', '#EAF4FF', rough=0.02, transmission=1.0, ior=1.47)
    return GLASS


COIN_METAL = mat_principled('nickel', '#D8E1EE', metallic=1.0, rough=0.18)
add_roughness_noise(COIN_METAL)

# ---------------------------------------------------------------- scenes


def scene_hero():
    floor()
    # five coins lying heads-up in a row, slightly irregular
    for i in range(5):
        x = -4.2 + i * 2.05 + random.uniform(-0.04, 0.04)
        y = 0.25 * math.sin(i * 0.9) + random.uniform(-0.06, 0.06)
        coin(f'c{i}', (x, y, COIN_T / 2), (0, 0, random.uniform(-0.12, 0.12)))
    # the sixth coin, mid-flip above the row, with motion blur
    c = coin('flip', (4.9, -0.4, 2.9), (1.15, 0.35, 0.4))
    scn.frame_set(1)
    c.keyframe_insert('rotation_euler', frame=1)
    c.rotation_euler = (1.55, 0.35, 0.45)
    c.keyframe_insert('rotation_euler', frame=2)
    scn.frame_set(1)
    scn.render.use_motion_blur = True
    scn.render.motion_blur_shutter = 0.6
    studio(key=1400, rim=900, fill=400)
    area_light((4.9, -3, 6), (4.9, -0.4, 2.9), 500, '#FFFFFF', 2)
    camera((0.6, -12.5, 9.0), (0.4, 0.2, 0.9), lens=41)


def scene_gamblers():
    floor()
    coin('a', (0, 0, 1.15), (1.05, 0.2, 0.5))
    coin('b', (-0.6, 0.9, COIN_T / 2), (0, 0, 0.4))
    studio()
    camera((0, -7.2, 3.2), (0, 0.2, 0.7), lens=60)


def scene_representativeness():
    floor()
    cols = ['#1F7BEA', '#FFFFFF', '#123EB2', '#FFFFFF', '#1F7BEA', '#E11D48']
    pts = [(-1.6, 0.2), (-0.55, -0.35), (0.5, 0.15), (1.55, -0.3), (-1.05, 1.15), (0.95, 1.15)]
    nums = ['4', '15', '23', '31', '38', '47']
    for (x, y), c, n in zip(pts, cols, nums):
        b = ball((x, y, 0.5), 0.5, c)
        bpy.ops.object.text_add(location=(x, y - 0.49, 0.5), rotation=(math.pi / 2, 0, 0))
        t = bpy.context.active_object
        t.data.body = n
        t.data.align_x = 'CENTER'
        t.data.align_y = 'CENTER'
        t.data.size = 0.36
        t.data.extrude = 0.01
        t.data.materials.append(mat_principled('num', '#0B1B3F' if c == '#FFFFFF' else '#FFFFFF', rough=0.3))
    studio()
    camera((0, -7.5, 2.6), (0, 0.4, 0.5), lens=60)


def scene_equiprobability():
    floor()
    rounded_die('d1', (-0.75, 0, 0.5), (0.0, 0.0, 0.5))
    rounded_die('d2', (0.85, 0.4, 0.5), (0, math.pi / 2, -0.35))
    studio()
    camera((0.2, -6.0, 3.4), (0.05, 0.2, 0.45), lens=60)


def scene_small_numbers():
    floor()

    def jar(x, r, h, n, seed):
        bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=r, depth=h, location=(x, 0, h / 2))
        j = bpy.context.active_object
        sol = j.modifiers.new('s', 'SOLIDIFY')
        sol.thickness = 0.04
        bpy.context.view_layer.objects.active = j
        bpy.ops.object.mode_set(mode='EDIT')
        bpy.ops.mesh.select_all(action='DESELECT')
        bpy.ops.object.mode_set(mode='OBJECT')
        # open the top: delete the upper cap
        top = [p for p in j.data.polygons if p.normal.z > 0.9]
        for p in top:
            p.select = True
        bpy.ops.object.mode_set(mode='EDIT')
        bpy.ops.mesh.delete(type='FACE')
        bpy.ops.object.mode_set(mode='OBJECT')
        bev = j.modifiers.new('b', 'BEVEL')
        bev.width = 0.02
        shade_smooth(j)
        j.data.materials.append(glass_mat())
        rng = random.Random(seed)
        br = 0.13
        inner = r - 0.06 - br
        pts = []
        layer = 0
        while len(pts) < n and layer < 20:
            z = 0.05 + br + layer * br * 1.75
            layer_pts = []
            tries = 0
            while len(pts) + len(layer_pts) < n and tries < 400:
                tries += 1
                a = rng.random() * 2 * math.pi
                rr = inner * math.sqrt(rng.random())
                px, py = math.cos(a) * rr, math.sin(a) * rr
                if all((px - qx) ** 2 + (py - qy) ** 2 > (2.05 * br) ** 2 for qx, qy in layer_pts):
                    layer_pts.append((px, py))
            for px, py in layer_pts:
                pts.append((px, py, z))
            layer += 1
        for px, py, z in pts:
            ball((x + px, py, z), br, '#1F7BEA' if rng.random() < 0.5 else '#E11D48', rough=0.15)

    jar(-1.35, 0.55, 1.2, 10, 1)
    jar(1.0, 1.05, 2.0, 70, 2)
    studio(key=1100)
    camera((0, -8.2, 3.6), (0, 0, 0.8), lens=55)


def scene_base_rate():
    floor()
    rng = random.Random(3)
    idx = list(range(100))
    rng.shuffle(idx)
    red = set(idx[:2])
    blue = set(idx[2:9])
    for i in range(100):
        x = (i % 10 - 4.5) * 0.42
        y = (i // 10 - 4.5) * 0.42
        if i in red:
            ball((x, y, 0.17), 0.17, '#E11D48')
        elif i in blue:
            ball((x, y, 0.17), 0.17, '#1D4ED8')
        else:
            ball((x, y, 0.16), 0.15, '#F4F7FC', rough=0.35, coat=0.3)
    studio()
    camera((0, -7.4, 7.2), (0, 0.1, 0), lens=58)


def scene_conjunction():
    floor()

    def disc(x, y, r, h, color, z):
        bpy.ops.mesh.primitive_cylinder_add(vertices=128, radius=r, depth=h, location=(x, y, z))
        d = bpy.context.active_object
        bev = d.modifiers.new('b', 'BEVEL')
        bev.width = 0.04
        bev.segments = 5
        shade_smooth(d)
        m = mat_principled('disc' + color, color, rough=0.05, transmission=0.85, ior=1.45, coat=1.0)
        d.data.materials.append(m)
        return d

    disc(0, 0, 1.6, 0.22, '#1F7BEA', 0.11)
    disc(0.55, -0.35, 0.62, 0.22, '#E11D48', 0.35)
    studio(key=1000)
    camera((0, -5.6, 4.6), (0.1, 0, 0.1), lens=55)


SCENES = {
    'hero': scene_hero,
    'gamblers': scene_gamblers,
    'representativeness': scene_representativeness,
    'equiprobability': scene_equiprobability,
    'small_numbers': scene_small_numbers,
    'base_rate': scene_base_rate,
    'conjunction': scene_conjunction,
}

SCENES[scene_name]()
scn.render.filepath = out_path
bpy.ops.render.render(write_still=True)
print('wrote', out_path)
