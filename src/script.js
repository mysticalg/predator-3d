// Time values are presentation seconds in the local feature. X is east. Forward is -Z.
const go=(x,z,text,hint='',r=2.45)=>({kind:'go',x,z,text,hint,r})
const use=(x,z,text,hint='',r=2.8)=>({kind:'use',x,z,text,hint,r})
const look=(x,z,y,text,hint='',hold=1.35)=>({kind:'look',x,z,y,text,hint,hold})
const aim=(x,z,y,text,hint='',hits=1)=>({kind:'aim',x,z,y,text,hint,hits})
const special=(kind,x,z,text,hint='',r=2.8)=>({kind,x,z,text,hint,r})
export const scenes=[
{t:221,still:223,name:'The briefing',act:1,zone:'base',light:'sunset',gun:'none',crew:[],lead:'The General is waiting at the coastal base.',steps:[
go(0,8,'Approach the jeep','Walk past the team’s helicopter.'),
go(-4,0,'Meet the General at the hut','Follow the headlights to the briefing hut.'),
use(2,-8.74,'Study the transponder position','Find the marked map on the table.')
]},
{t:623,still:755,name:'Lines away',act:1,zone:'wreck',light:'dawn',gun:'rifle',crew:['Hawkins','Poncho','Billy','Dillon','Mac','Blain'],lead:'Lead the rescue team to the missing helicopter.',steps:[
special('rope',0,17,'Rappel through the canopy','Hold E to descend.'),
go(-4,5,'Follow the first light into the jungle','Keep the line moving.'),
look(3,-10,5.4,'Find the helicopter in the trees','Hold the reticle on the fuselage. Right mouse magnifies.'),
use(1,-8,'Examine the torn tail section','Look for signs of a missile hit.')
]},
{t:809,still:831,name:'Six more men',act:1,zone:'trail',light:'day',gun:'rifle',crew:['Billy','Dillon','Poncho','Hawkins','Blain','Mac'],lead:'Two groups have used this trail. Read the prints with Billy.',steps:[
use(-2,9,'Identify the guerrilla tracks','Look for the column leading away from the wreck.'),
use(4,0,'Check the second set of prints','Six men wearing American boots.'),
use(-4,-9,'Recover the dog tags near the roots','Identify the missing patrol.'),
look(-2,-15,4.6,'Trace the ropes up into the canopy','Follow the lines above the clearing.')
]},
{t:1104,still:1266,name:'Five-metre spread',act:1,zone:'scout',light:'day',gun:'binos',crew:['Billy','Mac','Blain','Hawkins','Dillon','Poncho'],lead:'Stay quiet on the approach. Watch the camp from the ridge.',steps:[
go(4,7,'Move on the guerrilla trail','Hold C to move quietly.'),
special('quiet',-3,-2,'Creep up to the fallen tree','Hold C in the clearing. Running will give you away.'),
look(-6,-14,2.8,'Locate the machine-gun nest','Use the binoculars. Stay behind the log.'),
look(4,-16,1.5,'Observe the hostage hut','Watch the doorway on the right.')
]},
{t:1324,still:1490,name:'The fuel dump',act:2,zone:'raid',light:'day',gun:'rifle',crew:['Mac','Blain','Billy','Poncho','Hawkins','Dillon'],lead:'Get the team in position and hit the fuel dump.',steps:[
special('quiet',-4.5,9.9,'Slip down to the truck','Crouch while crossing open ground.'),
use(-4.8,8.16,'Arm the charge on the truck','Stay low at the tailgate.',3.45),
use(-3.45,5.5,'Release the truck','Move to its right side and remove the wheel stop.',2.28),
special('truck',-.77,7.8,'Get clear of the fuel dump','Move back as the truck rolls downhill.',2.67),
special('fight',0,-5,'Clear the firing positions','Use the stacked crates for cover. R reloads.'),
go(4,-12,'Push through to the palapa','Rally at the thatched hut.')
]},
{t:1596,still:1641,name:'Inside the compound',act:2,zone:'camp',light:'smoke',gun:'rifle',crew:['Dillon','Poncho','Mac'],lead:'Finish the assault and find the second hostage.',steps:[
special('fight',0,1,'Silence the last riflemen','Move between cover and watch the windows.'),
use(-5,-6,'Check the recovered equipment','Find the gear from the helicopter.'),
use(3,-11,'Collect the intelligence in the hut','Take the papers back to Dillon.')
]},
{t:1889,still:1968,name:'The eastern valley',act:2,zone:'valley',light:'mist',gun:'rifle',crew:['Poncho','Billy','Anna','Dillon','Mac','Blain','Hawkins'],lead:'Take the prisoner east. The valley is the only way out.',steps:[
go(5,7,'Move into the valley','Keep the squad together.'),
go(-4,-2,'Cross the shallow stream','Follow the bend under the vines.'),
go(3,-12,'Catch up with Billy','He has stopped ahead of the column.'),
look(-5,-19,6.5,'Scan the branches above Billy','Sweep the canopy for movement.')
]},
{t:2471,still:2586,name:'The sweep',act:2,zone:'sweep',light:'day',gun:'rifle',crew:['Billy','Mac','Dillon','Poncho','Blain'],lead:'Anna has broken away. Follow Hawkins into the brush.',steps:[
go(-4,7,'Follow Hawkins downhill','Trace the path through the ferns.'),
go(4,-1,'Reach Anna in the clearing','Keep moving through the undergrowth.'),
use(2,-6,'Find Hawkins’ abandoned radio','His weapon and radio are still here.'),
go(-5,-15,'Sweep the gully for Hawkins','Spread out along the ravine.')
]},
{t:2860,still:2871,name:'Contact',act:2,zone:'volley',light:'smoke',gun:'rifle',crew:['Mac','Dillon','Poncho','Billy'],lead:'Blain is down. Mac is firing into the tree line.',steps:[
go(-3,8,'Move up alongside Mac','Watch where he is firing.'),
aim(-5,-11,2.2,'Suppress the moving branches','Keep firing at the disturbance.',6),
aim(1,-13,3.5,'Walk fire across the tree line','Follow the disturbance to the right.',8),
aim(6,-11,2.2,'Fire through the last of the cover','Keep firing until the movement stops.',6),
use(-2,4,'Check on Mac and Blain','Regroup when the smoke clears.')
]},
{t:3028,still:3276,name:'First watch',act:3,zone:'ridge',light:'dusk',gun:'rifle',crew:['Mac','Dillon','Anna','Billy','Poncho'],lead:'Secure the high ground before nightfall.',steps:[
go(0,7,'Climb to the defensive position','Get above the valley floor.'),
use(-7,-1,'Set the western tripwire','Rig the tree on the left.'),
use(1,-9,'Cover the ridge with a trip flare','Protect the approach from below.'),
use(8,-2,'Close the eastern gap','Complete the perimeter.'),
go(-2,2,'Hand first watch to Mac','Rally in the centre.')
]},
{t:3464,still:3486,name:'Trip flare',act:3,zone:'boar',light:'night',gun:'rifle',crew:['Dillon','Billy','Poncho'],lead:'A flare has gone off in the dark. Find Mac.',steps:[
go(-5,4,'Run towards the trip flare','Follow the light on the ridge.'),
use(3,-5,'Identify what set off the wire','Check the animal beside Mac.'),
use(-4,5,'Inspect Blain’s empty poncho','Look for a break in the perimeter.'),
look(3,-8,7,'Check the branches overhead','The wires are still intact.')
]},
{t:3696,still:3726,name:'The net',act:3,zone:'net',light:'mist',gun:'rifle',crew:['Mac','Dillon','Billy','Anna','Poncho'],lead:'Leave one path through the wires. Rig a trap for the hunter.',steps:[
use(6,6,'Secure the first vine','Anchor the haul line to the tree.'),
use(-5,-3,'Hoist the counterweight','Raise the log clear of the trail.'),
use(0,-6,'Conceal the net under leaves','Cover the single unguarded path.'),
go(-4,7,'Take your position','Wait for movement on the trail.'),
special('net',0,-6,'Spring the net','Press E when the moving shape reaches the net.')
]},
{t:4063,still:4071,name:'Get Poncho out',act:3,zone:'wounded',light:'day',gun:'none',crew:['Billy','Anna'],lead:'The trap has failed. Get the wounded Poncho moving.',steps:[
use(-2,9,'Get Poncho to his feet','Leave the heavy gear.'),
use(1,6,'Retrieve the field radio','Take only the radio.'),
go(-4,-3,'Support Poncho across the slope','Dillon is going after Mac.'),
go(3,-14,'Follow Billy towards the gorge','Stay with Anna and Poncho.')
]},
{t:4451,still:4461,name:'Billy’s stand',act:3,zone:'bridge',light:'day',gun:'none',crew:['Anna','Poncho'],lead:'Cross the fallen tree over the gorge with Poncho.',steps:[
go(0,9,'Reach the log bridge','Stay close to the centre.'),
go(0,-9,'Carry Poncho across the gorge','Use small movements. A fall will restart the crossing.',1.8),
look(0,2,1.4,'Look back towards Billy','He has stopped on the log.'),
go(3,-16,'Move on with Anna and Poncho','Reach the far side of the trees.')
]},
{t:4554,still:4566,name:'Run',act:4,zone:'run',light:'day',gun:'rifle',crew:['Anna'],lead:'Get Anna out unarmed. Draw the hunter away from her.',steps:[
use(-2,12,'Keep Anna from picking up the weapon','Send her towards the helicopter.'),
aim(3,-8,4.8,'Cover Anna’s escape','Fire at the shimmer in the branches.',3),
special('escape',-4,3,'Break away from the plasma fire','Hold Shift to sprint. Keep moving.'),
special('escape',4,-7,'Run down the slope','Move out of the targeting beams.'),
special('jump',0,-16,'Leap over the waterfall','Press Space at the edge.')
]},
{t:4673,still:4810,name:'Cold as the river',act:4,zone:'falls',light:'blue',gun:'none',crew:[],lead:'Get out of the water. Something else has landed behind you.',steps:[
go(-2,4,'Swim to the far bank','Follow the current away from the falls.'),
use(2,-4,'Drag yourself through the mud','Get under the tangle of roots.'),
special('hide',2,-4,'Stay still beneath the roots','Hold C. Do not move while the lasers sweep over you.',3.6)
]},
{t:4860,still:4911,name:'The counterweight',act:4,zone:'build',light:'dusk',gun:'none',crew:[],lead:'Prepare the ravine before the light goes.',steps:[
use(-5,8,'Gather strong vines','Cut the vines on the ravine wall.'),
use(4,-5,'Raise the heavy log','Rig the counterweight above the side path.'),
use(0,-9,'Set the spikes beneath the roots','Cover the narrow entrance.'),
use(-4,1,'Make a bow and explosive arrows','Use the branches and salvaged ammunition.'),
use(4,8,'Light the torch and call the hunter','Draw it into the ravine.')
]},
{t:5207,still:5299,name:'Fire in the trees',act:4,zone:'bow',light:'fire',gun:'bow',crew:[],lead:'Use the fire to draw it out. Watch the distortion in the leaves.',steps:[
go(-4,8,'Reach the firing position','Use the trees for cover.'),
aim(4,-12,3.6,'Hit the cloaked hunter with an arrow','Hold the mouse to draw. Release to shoot.'),
special('escape',5,0,'Evade the answering plasma fire','Sprint clear of the red beams.'),
use(5,-2,'Throw a stone to draw its fire','Make the hunter reveal its position.'),
aim(-5,-12,2.3,'Throw the spear from cover','Hold fire, then release towards the hunter.'),
use(-4,-10,'Trace the luminous blood','Look for green blood on the leaves.'),
go(-2,3,'Return to the hiding place','The trail has doubled back.'),
special('escape',2,14,'Dive into the water','Break away from the explosion.')
]},
{t:5637,still:5751,name:'Face to face',act:4,zone:'duel',light:'night',gun:'fists',crew:[],lead:'The river has washed off the mud. You are visible again.',steps:[
go(0,8,'Climb out of the water','Move onto the bank.'),
special('duel',0,0,'Survive the close fight','Sidestep the swings. Strike three times at close range.'),
special('chase',0,-11,'Get beneath the roots','Lead it to the spikes.'),
special('trap',4,-6,'Drop the counterweight','It has seen the spikes. Press E as it steps under the log.')
]},
{t:6033,still:6051,name:'The countdown',act:4,zone:'blast',light:'fire',gun:'none',crew:[],lead:'The device on its wrist is counting down. Get clear.',steps:[
special('race',-5,7,'Run from the clearing','Hold Shift. Keep the marker ahead of you.'),
special('race',4,-2,'Cut across the gully','Stay ahead of the blast.'),
special('race',-3,-13,'Get down behind the ridge','Reach the far side before detonation.')
]},
{t:6111,still:6126,name:'Extraction',act:4,zone:'pickup',light:'ash',gun:'none',crew:[],lead:'The helicopter has found you in the smoke.',steps:[
go(-3,6,'Follow the rotor noise','Move towards the lights in the dust.'),
go(2,-6,'Approach the helicopter','Anna and the General are aboard.'),
use(1.05,-9.48,'Board the helicopter','Leave the valley.',3.46)
]}
]


import timeline from './cues.json'
for(let scene of scenes){scene.cues=timeline[scene.zone];scene.t=scene.cues[0]}
