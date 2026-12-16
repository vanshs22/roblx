# Builds the Remotion project for the same story as roblx examples/v10-ember-street: same narration wav, same word times, same beat cues.
import json, copy, subprocess, os
R='/projects/sandbox/roblx/skills/roblox-story-studio/examples/v10-ember-street/voice/'; P='/projects/sandbox/blocky-studio/projects/ember-street/'; EX='/projects/sandbox/blocky-studio/projects/example/'
t=json.load(open(R+'timing.json'))
words=[]; idx={}
for l in t['lines']:
    for k,w in enumerate(l['words']):
        parts=w['word'].split()
        if len(parts)>1:
            d=(w['end']-w['start'])/len(parts)
            for j,pw in enumerate(parts):
                idx[(l['index'],len([1 for x in words if x['line']==l['index']]))]=len(words)
                words.append({'w':pw+('.' if j==len(parts)-1 and False else ''),'t':round(w['start']+j*d,3),'end':round(w['start']+(j+1)*d-0.01,3),'line':l['index']})
        else:
            idx[(l['index'],len([1 for x in words if x['line']==l['index']]))]=len(words)
            words.append({'w':w['word'],'t':w['start'],'end':w['end'],'line':l['index']})
def W(l,k): return idx[(l,k)]
speech_end=words[-1]['end']
json.dump({'speech_end':round(speech_end,3),'words':[{'w':w['w'],'t':w['t'],'end':w['end']} for w in words]},open(P+'words.json','w'),indent=1)
open(P+'script.txt','w').write(' '.join(l['text'] for l in t['lines']))
subprocess.run(['/projects/sandbox/.bin/ffmpeg','-y','-loglevel','error','-i',R+'voice.mp3','-ar','44100','-ac','1',P+'audio/narration.wav'],check=True)
ex=json.load(open(EX+'story.json')); cast=json.load(open(EX+'cast.json'))
cast['shade']=copy.deepcopy(cast['pip']); cast['shade']['skin']='#d8d0c4'
json.dump(cast,open(P+'cast.json','w'),indent=1)
E1,E2,E3,E4,E5,E6=ex['shots']
def sh(base,id,cue,**kw):
    s=copy.deepcopy(base); s['id']=id; s['cue']=cue; s.update(kw); return s
def cam(*keys,fov=47): return {'fov':fov,'keys':list(keys)}
def k(u,pos,target,ease=None):
    o={'u':u,'pos':pos,'target':target}
    if ease: o['ease']=ease
    return o
EMB=lambda c=[-3,6,-10],n=160:[{'type':'embers','count':n,'box':[40,16,40],'centre':c,'size':0.16,'gain':1.2}]
street=lambda look,**kw:dict(set='fireStreet',look=look,setParams={'houses':{'lit':0.6}},**kw)
shots=[]
s1=sh(E1,'1_light',W(0,0)); s1['vfx']=EMB(); s1['actors'][0]['clips']=[{'clip':'handUpQuick','word':W(0,3)}]; s1['actors'][0]['faces']=[{'f':0,'v':'neutralTalk'},{'word':W(0,5),'v':'bigHappy'}]; shots.append(s1)
s2=sh(E2,'2_every_one',W(1,0)); s2['vfx']=EMB([-4,6,-25]); shots.append(s2)
court=dict(set='fireCourtyard',look='FIRE_WARM',shadow={'focus':[0,0,-2],'extent':30})
shots.append(dict(id='3_market',cue=W(2,0),**court,actors=[{'character':'nana','pos':[-1.5,-2],'yaw':25,'faces':[{'f':0,'v':'neutralTalk'}]},{'character':'pip','pos':[2.2,-3],'yaw':-50,'faces':[{'f':0,'v':'blank'}]}],camera=cam(k(0,[3,4.5,10],[0,3.6,-2]),k(1,[2.2,4.4,8.6],[0,3.6,-2],'linear'),fov=47)))
shots.append(dict(id='3b_keeps',cue=W(2,6),**court,vfx=EMB([0,5,-4],120),actors=[{'character':'nana','pos':[-1.5,-2],'yaw':25,'clips':[{'clip':'pointUp','word':W(2,8)}],'faces':[{'f':0,'v':'neutralTalk'},{'word':W(2,8),'v':'angryTalk'}]}],camera=cam(k(0,[2.4,4.2,4.5],[-1.5,4.0,-2]),k(1,[1.8,4.2,3.6],[-1.5,4.0,-2],'linear'),fov=42)))
kit=dict(set='kitchen',look='INTERIOR_NEUTRAL',lookOverrides=E3['lookOverrides'],setParams={'chairs':[]})
shots.append(dict(id='4_bakery',cue=W(3,0),shadow=E3['shadow'],**kit,actors=[{'character':'nana','pos':[-4,-3],'yaw':40,'faces':[{'f':0,'v':'neutralTalk'}]},{'character':'pip','pos':[-3.5,-5.8],'yaw':-70,'faces':[{'f':0,'v':'blank'}]}],camera=E3['camera']))
s5=sh(E4,'5_laughed',W(3,5)); s5['actors'][0]['faces']=[{'f':0,'v':'neutralTalk'},{'word':W(3,8),'v':'laugh'}]; s5['actors'][0]['clips']=[{'clip':'shrugOut','word':W(3,8)}]; shots.append(s5)
shots.append(dict(id='6_joking',cue=W(4,0),shadow=E3['shadow'],**kit,actors=[{'character':'nana','pos':[-4,-3],'yaw':40,'faces':[{'f':0,'v':'deadpan'}]},{'character':'pip','pos':[-3.5,-5.8],'yaw':-70,'faces':[{'f':0,'v':'smug'},{'word':W(4,4),'v':'happyArcs'}]}],camera=cam(k(0,[7.2,4.6,0.5],[-4,4.2,-3]),k(1,[6.2,4.6,0.2],[-4,4.2,-3],'linear'),fov=40)))
night=lambda **kw:dict(set='fireStreet',look='NIGHT_EMBER',setParams={'houses':{'lit':0.6}},**kw)
shots.append(dict(id='7_walk_home',cue=W(5,0),**night(shadow={'focus':[-3.5,0,-8],'extent':40}),vfx=EMB([-3,6,-10]),actors=[{'character':'pip','pos':[-3.5,-2],'yaw':180,'clips':[{'clip':'walk','at':20}],'faces':[{'f':0,'v':'neutralTalk'},{'word':W(5,8),'v':'worried'}],'path':[{'f':0,'pos':[-3.5,-2]},{'f':20,'pos':[-3.5,-2]},{'f':95,'pos':[-3.5,-9]}]}],camera=cam(k(0,[-1.5,4.6,6],[-3.5,4,-14]),k(1,[-2.2,4.6,5],[-3.5,4,-14],'linear'))))
s8=sh(E5,'8_lamp_out',W(6,0)); s8['actors'][0]['faces']=[{'f':0,'v':'worried'},{'word':W(6,5),'v':'nervous'}]; s8['vfx']=EMB(); shots.append(s8)
shots.append(dict(id='9_stranger',cue=W(7,0),**night(shadow={'focus':[-3.5,0,-8],'extent':40}),vfx=EMB([-3,6,-8]),actors=[{'character':'pip','pos':[-3.5,-2],'yaw':180,'faces':[{'f':0,'v':'nervous'}]},{'character':'shade','pos':[-3.5,-11],'yaw':0,'faces':[{'f':0,'v':'hollowShock'}]}],camera=cam(k(0,[-0.5,3.4,8],[-3.5,4,-11]),k(1,[-1.5,3.6,6.4],[-3.5,4,-11],'linear'),fov=45)))
shots.append(dict(id='10_smiled',cue=W(8,0),**night(shadow={'focus':[-3.5,0,-6],'extent':30}),vfx=EMB([-3,6,-8]),actors=[{'character':'shade','pos':[-3.5,-6],'yaw':0,'faces':[{'f':0,'v':'smug'},{'word':W(8,4),'v':'hollowShock'}]}],camera=cam(k(0,[-2.5,4.4,3.5],[-3.5,4.2,-6]),k(1,[-3.2,4.3,1.2],[-3.5,4.2,-6],'easeOutCubic'),fov=40)))
json.dump({'audio':'audio/ember-street.wav','names':['Nana','Pip','Ember','Street'],'sfx':[],'shots':shots},open(P+'story.json','w'),indent=1)
print(len(words),'words',speech_end,'cues',[s['cue'] for s in shots])
