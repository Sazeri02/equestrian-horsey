"""Inspect the two independent GLB exports in Blender 4.3 workbench.
Run in a fresh background Blender process. No game scene, tack or shaders.
"""
from pathlib import Path
from mathutils import Vector
import bpy
out=Path('../review')
out.mkdir(exist_ok=True)
for basename in ('thalia','thalia-lite'):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(Path('public',basename+'.glb').resolve()),import_pack_images=False)
    scene=bpy.context.scene
    print([(o.name,o.type) for o in scene.objects])
    obj,=[o for o in scene.objects if o.type=='MESH' and len(o.data.vertices)>8000]
    rig,=[o for o in scene.objects if o.type=='ARMATURE']
    assert len(rig.data.bones)==21
    sizes=obj.dimensions
    assert 2.58<sizes.x<2.63 and .68<sizes.y<.73 and 2.03<sizes.z<2.10
    print('Imported',basename,len(obj.data.vertices),len(obj.data.polygons),tuple(sizes),'bones',len(rig.data.bones))
    scene.render.engine='BLENDER_WORKBENCH'
    scene.render.resolution_percentage=100
    scene.render.resolution_x=840
    scene.render.resolution_y=660
    scene.render.image_settings.file_format='JPEG'
    scene.render.image_settings.quality=96
    scene.display.render_aa='8'
    scene.world=bpy.data.worlds.new('Inspection')
    scene.world.color=(.112,.139,.164)
    shading=scene.display.shading
    shading.background_type='WORLD'
    shading.light='STUDIO'
    shading.color_type='SINGLE'
    shading.single_color=(.695,.64,.575)
    shading.show_cavity=True
    shading.cavity_type='WORLD'
    shading.show_object_outline=False
    camera=bpy.data.cameras.new('Survey')
    camera.type='ORTHO'
    camera.ortho_scale=3.04
    lens=bpy.data.objects.new('Survey',camera)
    scene.collection.objects.link(lens)
    scene.camera=lens
    centre=Vector((.25,0,1.08))
    for view,d in [('side',(0,-1,0)),('front',(1,0,0)),('rear',(-1,0,0)),('top',(0,0,1)),('quarter',(.83,-1,.16))]:
        lens.location=centre+Vector(d)*6
        lens.rotation_euler=(centre-lens.location).to_track_quat('-Z','Y').to_euler()
        scene.render.filepath=str((out/(basename+'-'+view+'.jpg')).resolve())
        bpy.ops.render.render(write_still=True)
