# The blog's desk, for the list of articles (preview): the studio's oak top seen from straight above,
# and a bound report that lies on it, rendered apart (the report alone, and its shadow alone) so the page
# can lay one down per article, print its title on the cover and lift it when pointed at.
#
#   blender -b --factory-startup -P blog_desk.py -- OUTDIR [SAMPLES] [SCALE]
#
# SCALE multiplies the pixels per metre (1 = 1600 for the desk, 4000 for the report), for quick tests.
# Metres; the desk's top face at z = 0; seen from above, x runs right and y up the picture.
import bpy, bmesh, math, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import common
from common import area, aim
from objects.desk_frame import _oak
from objects.desk_kit import prism, rrect, mesh_object, new_material, principled, N, out, M

argv = sys.argv[sys.argv.index("--") + 1:]
OUT = argv[0]
SAMPLES = int(argv[1]) if len(argv) > 1 else 96
K = float(argv[2]) if len(argv) > 2 else 1.0
os.makedirs(OUT, exist_ok=True)

A4_W, A4_H = 0.210, 0.297
DESK_SPAN = (1.80, 1.20)        # the stretch of desk rendered
PPM_DESK = 1600 * K
PPM_REPORT = 4000 * K
MARGIN = 0.04                   # room around the report for its shadow

# Each cover's card colour, sRGB: a project's ground (the home page's band colours), or an article's own
# colour (the ink of an article about no project, the coral of the game's pink). ONLY=key,key renders just those.
COVERS = {"marine": "#63bdea", "ink": "#17130f", "coral": "#f98f99"}
ONLY = [k for k in os.environ.get("ONLY", "").split(",") if k]


def linear(hexc):
    c = [int(hexc[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in c)


# ---------------------------------------------------------------- materials

def paper(name, colour, rough=0.82, sheen=0.0):
    """Paper or card: a matte colour with a fine fibre bump."""
    m, t = new_material(name)
    tc = N(t, "ShaderNodeTexCoord")
    fib = out(N(t, "ShaderNodeTexNoise", out(tc, "Object"), Scale=1400.0, Detail=3.0, Roughness=0.7), "Factor")
    bump = N(t, "ShaderNodeBump", Strength=0.06, Distance=0.00005, Height=fib)
    principled(t, **{"Base Color": (*colour, 1), "Roughness": rough, "Normal": out(bump),
                     "Sheen Weight": sheen, "Specular IOR Level": 0.35})
    return m


def spine_plastic():
    m, t = new_material("binder")
    principled(t, **{"Base Color": (0.012, 0.011, 0.010, 1), "Roughness": 0.32, "Specular IOR Level": 0.5,
                     "Coat Weight": 0.3, "Coat Roughness": 0.15})
    return m


# ---------------------------------------------------------------- the report

def sheet(name, w, h, z, t, mat, curl=0.0, x0=0.0, y0=0.0):
    """A sheet of card w by h, lying at height z, t thick; its free (right) edge lifted by curl metres."""
    bm = bmesh.new()
    nx, ny = 28, 2
    grid = []
    for j in range(ny + 1):
        row = []
        for i in range(nx + 1):
            u = i / nx
            x = x0 - w / 2 + w * u
            y = y0 - h / 2 + h * j / ny
            row.append(bm.verts.new((x, y, z + curl * u ** 2.4)))
        grid.append(row)
    for j in range(ny):
        for i in range(nx):
            bm.faces.new((grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]))
    ob = mesh_object(name, bm, [mat], smooth=True)
    sd = ob.modifiers.new("thick", "SOLIDIFY")
    sd.thickness = t
    sd.offset = -1
    return ob


def report(cover_hex):
    """A report in a slide binder: a card back, a block of pages that shows a millimetre or two at the
    right and bottom, a coloured card cover on top, its free edge lifting a little, and a black plastic
    spine clamped over the left edge."""
    cover = paper("cover", linear(cover_hex), rough=0.86)
    pages = paper("pages", (0.80, 0.78, 0.73), rough=0.9)
    obs = [
        sheet("back", A4_W, A4_H, 0.0004, 0.0004, cover),
        sheet("pages", A4_W - 0.001, A4_H - 0.001, 0.0034, 0.0030, pages, curl=0.0008, x0=0.0012, y0=-0.0012),
        sheet("cover", A4_W, A4_H, 0.0040, 0.0004, cover, curl=0.0022),
    ]
    # The spine: a rounded bar over the left edge, a little longer than the page.
    bar = prism(rrect(0.0075, 0.0056, 0.0026), -A4_H / 2 - 0.0012, A4_H / 2 + 0.0012, axis="y")
    sp = mesh_object("spine", bar, [spine_plastic()], bevel=0.0006, segs=3)
    sp.location = (-A4_W / 2 + 0.0026, 0, 0.0028)
    obs.append(sp)
    return obs


# ---------------------------------------------------------------- scene

# Where the window's light comes from, and the point of the desk it is aimed at: low on the upper left,
# so a report's edge throws a shadow a few millimetres long and the monstera's leaves fall across the
# desk's upper left.
KEY_AT = (-2.6, 1.7, 2.2)
KEY_AIM = (-0.2, 0.15, 0.0)


def lights():
    """The studio by day, from above: sun through a window low on the upper left (crisp shadows that fall
    right and down the picture), the sky's soft light from above filling them, and the studio's
    reflection-only environment for the lacquer's sheen."""
    from mathutils import Vector
    sd = bpy.data.lights.new("sun", "SUN")
    sd.energy = float(os.environ.get("SUN", "4.0"))
    sd.angle = math.radians(float(os.environ.get("SUN_ANGLE", "1.2")))
    sd.color = (1.0, 0.91, 0.80)
    sun = bpy.data.objects.new("sun", sd)
    bpy.context.scene.collection.objects.link(sun)
    sun.location = KEY_AT
    aim(sun, KEY_AIM)
    sky = float(os.environ.get("SKY", "120"))
    area("sky", (0.4, -0.3, 2.2), (0.0, 0.0, 0.0), 3.0, (0.90, 0.94, 1.0), sky)
    world = bpy.data.worlds.new("room")
    bpy.context.scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    bg.inputs["Color"].default_value = (0.20, 0.20, 0.21, 1)
    bg.inputs["Strength"].default_value = float(os.environ.get("AMBIENT", "0.30"))
    common.reflections(world, bg)


def top_camera(cx, cy, w, h, ppm):
    scn = bpy.context.scene
    cd = bpy.data.cameras.new("cam")
    cd.type = "ORTHO"
    cd.sensor_fit = "HORIZONTAL"
    cd.ortho_scale = w
    cam = bpy.data.objects.new("cam", cd)
    scn.collection.objects.link(cam)
    scn.camera = cam
    cam.location = (cx, cy, 3.0)
    cam.rotation_euler = (0, 0, 0)
    scn.render.resolution_x = int(round(w * ppm))
    scn.render.resolution_y = int(round(h * ppm))
    return cam


def render(path):
    bpy.context.scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
    print("wrote", path)


def desk_pass():
    common.reset()
    common.cycles(SAMPLES, 100)
    bpy.context.scene.render.film_transparent = False
    lights()
    w, h = DESK_SPAN
    bm = prism(rrect(w + 0.2, h + 0.2, 0.01), -0.03, 0.0)
    mesh_object("desk top", bm, [_oak("oak butcher block")])
    top_camera(0, 0, w, h, PPM_DESK)
    render(os.path.join(OUT, "desk.png"))


def report_passes(key, hexc):
    common.reset()
    common.cycles(SAMPLES, 100)
    lights()
    obs = report(hexc)
    w, h = A4_W + 2 * MARGIN, A4_H + 2 * MARGIN
    top_camera(0, 0, w, h, PPM_REPORT)
    # The report alone: a cut-out with no floor.
    render(os.path.join(OUT, f"report-{key}.png"))
    # Its shadow alone, on the desk's colour: the report casts it but isn't seen.
    floor = common.floor(ground=(0.20, 0.11, 0.05))
    for ob in obs:
        ob.visible_camera = False
    render(os.path.join(OUT, f"shadow-{key}.png"))


def leaves_pass():
    """The monstera beside the desk, out of the picture between the window and the desk: only its
    shadow is rendered, on its own, so the page can lay it over the desk and the reports and let it
    sway."""
    common.reset()
    common.cycles(SAMPLES, 100)
    lights()
    from lib import made
    from objects import monstera
    obs = made(monstera.build)
    root = bpy.data.objects.new("plant", None)
    bpy.context.scene.collection.objects.link(root)
    for ob in obs:
        if ob.parent is None:
            ob.parent = root
    root.scale = (common.SCALE,) * 3
    bpy.context.view_layer.update()
    # Put the middle of the leaves on the line from the window to the desk's upper left, at TOWARD of
    # the way down it.
    pts = [ob.matrix_world @ v.co for ob in obs if ob.type == "MESH" for v in ob.data.vertices]
    top = max(p.z for p in pts)
    leafy = [p for p in pts if p.z > top * 0.45]
    c = sum(leafy, start=pts[0] * 0) / len(leafy)
    t = float(os.environ.get("TOWARD", "0.62"))
    target = [KEY_AT[i] + (TARGET[i] - KEY_AT[i]) * t for i in range(3)]
    root.location = (target[0] - c.x, target[1] - c.y, target[2] - c.z)
    root.rotation_euler = (0, 0, math.radians(float(os.environ.get("PLANT_TURN", "30"))))
    for ob in obs:
        ob.visible_camera = False
    common.floor(ground=(0.20, 0.11, 0.05))
    w, h = DESK_SPAN
    top_camera(0, 0, w, h, PPM_DESK)
    render(os.path.join(OUT, "leaves.png"))


# Where the leaves' shadow lands (desk metres).
TARGET = (-0.62, 0.40, 0.0)

PASSES = set(os.environ.get("PASSES", "desk,report,leaves").split(","))
if "desk" in PASSES:
    desk_pass()
if "report" in PASSES:
    for k, c in COVERS.items():
        if not ONLY or k in ONLY:
            report_passes(k, c)
if "leaves" in PASSES:
    leaves_pass()
