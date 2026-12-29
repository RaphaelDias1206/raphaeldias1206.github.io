/* Biblioteca de programas e treinos prontos do Carga.
   Cada exercício: "id séries x reps descanso(s)". Ids da biblioteca RepDB.
   Programas clássicos aparecem com o nome genérico do método. */
window.PROGRAMS = [
{id:"arc", name:"Seu plano do ARC", tag:"Seu plano", goal:["Hipertrofia"], level:"Intermediário", dpw:5, dur:"60–75 min", equip:"Academia completa",
 desc:"O plano que montamos para você. Pull, Push, Legs, descanso, Upper, Lower, descanso. Cada músculo duas vezes por semana, sem supino deitado, com antebraço e abdômen distribuídos na semana.",
 sched:[0,1,2,-1,3,4,-1],
 days:[
  ["Pull","Costas, deltoide posterior, bíceps e antebraço","pull-up 3x6-10 150; barbell-row 3x8-10 150; close-grip-lat-pulldown 3x10-12 120; face-pull 3x12-15 75; barbell-curl 3x8-12 75; hammer-curl 2x10-12 75; barbell-wrist-curl 3x12-15 60; db-reverse-wrist-curl 3x12-15 60"],
  ["Push","Peito, ombros, tríceps e abdômen","chest-press-machine 3x6-10 150; seated-db-press 3x8-10 150; cable-fly 3x12-15 75; lateral-raise 4x12-15 60; dips 3x8-12 120; cable-overhead-tricep-extension 3x10-12 75; decline-crunch 3x10-15 60"],
  ["Legs","Quadríceps, posteriores, glúteos, panturrilha e abdômen","squat 3x6-10 180; stiff-leg-deadlift 3x8-10 150; leg-press 3x10-12 120; leg-curl 3x10-12 75; standing-calf-raise 4x10-15 60; hanging-leg-raise 3x10-15 60"],
  ["Upper","Peito, costas, ombros, braços e antebraço","landmine-press 3x8-10 120; single-arm-db-row 3x8-12 120; seated-cable-row 3x10-12 90; cable-fly 2x12-15 75; cable-lateral-raise 3x12-15 60; machine-reverse-fly 2x12-15 60; incline-db-curl 3x10-12 75; tricep-pushdown 3x10-12 75; ez-bar-reverse-curl 2x10-12 60"],
  ["Lower","Glúteos, quadríceps, posteriores, adutores e core","romanian-deadlift 3x5-8 180; bulgarian-split-squat 3x8-10 120; hip-thrust 3x8-12 120; leg-extension 3x12-15 75; hip-adduction 2x12-15 60; seated-calf-raise 3x12-15 60; cable-crunch 3x10-15 60; side-plank 2x30-45 45"]
 ]},
{id:"ppl6", name:"Push Pull Legs 6 dias", goal:["Hipertrofia"], level:"Intermediário", dpw:6, dur:"60–75 min", equip:"Academia completa",
 desc:"O split mais popular para ganhar massa. Cada músculo duas vezes por semana com volume alto. Dia A mais pesado, dia B com mais repetições.",
 sched:[0,1,2,3,4,5,-1],
 days:[
  ["Push A","Força em peito e ombros","bench-press 4x5-8 180; ohp 3x6-8 150; incline-db-press 3x8-12 120; cable-lateral-raise 3x12-15 60; tricep-pushdown 3x10-12 75; overhead-tricep-extension 2x10-12 75"],
  ["Pull A","Força em costas","deadlift 3x4-6 180; pull-up 4x6-10 150; barbell-row 3x8-10 120; face-pull 3x15-20 60; barbell-curl 3x8-12 75; hammer-curl 2x10-12 60"],
  ["Legs A","Agachamento pesado","squat 4x5-8 180; romanian-deadlift 3x8-10 150; leg-press 3x10-12 120; leg-curl 3x10-12 75; standing-calf-raise 4x10-15 60"],
  ["Push B","Volume em peito e ombros","incline-bench-press 4x8-10 150; seated-db-press 3x8-12 120; cable-fly 3x12-15 75; lateral-raise 4x15-20 60; dips 3x8-12 120; cable-overhead-tricep-extension 3x12-15 60"],
  ["Pull B","Volume em costas","lat-pulldown 4x8-12 120; seated-cable-row 3x10-12 90; single-arm-db-row 3x10-12 90; machine-reverse-fly 3x12-15 60; incline-db-curl 3x10-12 75; cable-hammer-curl 2x12-15 60"],
  ["Legs B","Unilateral e posterior","hack-squat 3x8-12 150; bulgarian-split-squat 3x10-12 120; hip-thrust 3x8-12 120; seated-leg-curl 3x12-15 75; leg-extension 3x12-15 60; seated-calf-raise 4x12-15 60"]
 ]},
{id:"ppl3", name:"Push Pull Legs 3 dias", goal:["Hipertrofia","Iniciante"], level:"Iniciante", dpw:3, dur:"55–70 min", equip:"Academia completa",
 desc:"O mesmo PPL em três dias. Cada músculo uma vez por semana com bastante volume, bom para semanas corridas ou para quem está começando.",
 sched:[0,-1,1,-1,2,-1,-1],
 days:[
  ["Push","Peito, ombros e tríceps","bench-press 3x6-10 150; seated-db-press 3x8-12 120; incline-db-press 3x10-12 90; lateral-raise 3x12-15 60; tricep-pushdown 3x10-12 60"],
  ["Pull","Costas e bíceps","lat-pulldown 3x8-12 120; seated-cable-row 3x10-12 90; single-arm-db-row 3x10-12 90; face-pull 3x15 60; barbell-curl 3x10-12 60"],
  ["Legs","Pernas e core","squat 3x6-10 180; romanian-deadlift 3x8-10 150; leg-press 3x10-12 120; leg-curl 3x12 60; standing-calf-raise 3x12-15 60; plank 3x30-60 45"]
 ]},
{id:"ul4", name:"Upper Lower 4 dias", goal:["Hipertrofia","Força"], level:"Intermediário", dpw:4, dur:"60–70 min", equip:"Academia completa",
 desc:"Superior e inferior duas vezes por semana. Um dos splits com melhor relação entre resultado e tempo, com um dia de força e um de volume para cada metade.",
 sched:[0,1,-1,2,3,-1,-1],
 days:[
  ["Upper força","Peito, costas e ombros pesados","bench-press 4x5-6 180; barbell-row 4x5-6 180; ohp 3x6-8 150; weighted-pull-up 3x6-8 150; barbell-curl 2x8-10 75; skull-crusher 2x8-10 75"],
  ["Lower força","Agachamento e terra","squat 4x5-6 180; romanian-deadlift 3x6-8 150; leg-press 3x8-10 120; leg-curl 3x8-10 90; standing-calf-raise 4x8-10 60"],
  ["Upper volume","Mais repetições","incline-db-press 4x8-12 120; seated-cable-row 4x10-12 90; seated-db-press 3x10-12 90; lat-pulldown 3x10-12 90; cable-lateral-raise 3x15 60; incline-db-curl 3x12 60; tricep-pushdown 3x12 60"],
  ["Lower volume","Unilateral e glúteo","hack-squat 3x10-12 150; bulgarian-split-squat 3x10-12 120; hip-thrust 3x10-12 120; seated-leg-curl 3x12-15 75; leg-extension 3x12-15 60; seated-calf-raise 4x12-15 60; cable-crunch 3x12-15 60"]
 ]},
{id:"fb3", name:"Corpo inteiro 3x para iniciantes", goal:["Iniciante","Hipertrofia"], level:"Iniciante", dpw:3, dur:"45–60 min", equip:"Academia completa",
 desc:"Treinos A e B alternados, três vezes por semana. Poucos exercícios, muita prática dos movimentos básicos. O melhor começo para os primeiros 3 a 6 meses.",
 sched:[0,-1,1,-1,0,-1,-1],
 days:[
  ["Corpo inteiro A","Agachamento, supino e remada","squat 3x8-10 150; bench-press 3x8-10 150; seated-cable-row 3x10-12 90; seated-db-press 2x10-12 90; leg-curl 2x12 60; plank 3x30-45 45"],
  ["Corpo inteiro B","Terra, puxada e desenvolvimento","romanian-deadlift 3x8-10 150; lat-pulldown 3x10-12 90; leg-press 3x10-12 120; incline-db-press 3x10-12 90; lateral-raise 2x12-15 60; dumbbell-calf-raise 2x15 60"]
 ]},
{id:"sl5x5", name:"5x5 de força", goal:["Força","Iniciante"], level:"Iniciante", dpw:3, dur:"45–60 min", equip:"Barra e rack",
 desc:"Método clássico de progressão linear (no estilo StrongLifts). Treinos A e B alternados, cinco séries de cinco nos levantamentos básicos, e você soma 5 lb no agachamento, supino, remada e desenvolvimento a cada treino que completar, e 10 lb no terra.",
 sched:[0,-1,1,-1,0,-1,-1],
 days:[
  ["5x5 A","Agachamento, supino, remada","squat 5x5 180; bench-press 5x5 180; barbell-row 5x5 150"],
  ["5x5 B","Agachamento, desenvolvimento, terra","squat 5x5 180; ohp 5x5 180; deadlift 1x5 180"]
 ]},
{id:"str4", name:"Força 4 dias (ondulado)", goal:["Força"], level:"Avançado", dpw:4, dur:"70–90 min", equip:"Barra e rack",
 desc:"Um levantamento principal por dia com séries pesadas, seguido de acessórios (no espírito do 5/3/1 e do nSuns). Ideal depois de esgotar a progressão linear.",
 sched:[0,1,-1,2,3,-1,-1],
 days:[
  ["Dia do supino","Supino pesado + acessórios","bench-press 5x3-5 180; close-grip-bench-press 3x6-8 150; chin-ups 4x6-10 120; dips 3x8-12 90; face-pull 3x15 60"],
  ["Dia do agachamento","Agachamento pesado + acessórios","squat 5x3-5 180; front-squat 3x6-8 150; leg-curl 3x10-12 75; hanging-leg-raise 3x10-15 60"],
  ["Dia do desenvolvimento","Desenvolvimento pesado + acessórios","ohp 5x3-5 180; incline-db-press 3x8-10 120; barbell-row 4x8 120; lateral-raise 3x15 60; tricep-pushdown 3x12 60"],
  ["Dia do terra","Terra pesado + acessórios","deadlift 5x2-4 210; romanian-deadlift 3x6-8 150; lat-pulldown 3x10 90; back-extension 3x12 60; cable-crunch 3x12-15 60"]
 ]},
{id:"tiers", name:"Força em camadas T1 T2 T3", goal:["Força","Hipertrofia"], level:"Intermediário", dpw:4, dur:"60–75 min", equip:"Academia completa",
 desc:"Cada treino tem três camadas (no estilo GZCL). T1 pesado com poucas reps, T2 moderado com mais volume e T3 leve com muitas reps até perto da falha.",
 sched:[0,1,-1,2,3,-1,-1],
 days:[
  ["T1 agachamento","Agachamento / supino / costas","squat 5x3 180; bench-press 3x10 120; lat-pulldown 3x15-20 75"],
  ["T1 desenvolvimento","Desenvolvimento / terra / costas","ohp 5x3 180; deadlift 3x8 150; single-arm-db-row 3x15-20 75"],
  ["T1 supino","Supino / agachamento / costas","bench-press 5x3 180; squat 3x10 150; seated-cable-row 3x15-20 75"],
  ["T1 terra","Terra / desenvolvimento / costas","deadlift 5x3 210; ohp 3x10 120; lat-pulldown 3x15-20 75"]
 ]},
{id:"gvt", name:"Volume alemão 10x10", goal:["Hipertrofia"], level:"Avançado", dpw:3, dur:"60 min", equip:"Academia completa",
 desc:"Dez séries de dez no exercício principal com 60 a 90 segundos de descanso (German Volume Training). Comece com cerca de 60% do seu máximo. Brutal e eficaz por blocos de 4 a 6 semanas.",
 sched:[0,-1,1,-1,2,-1,-1],
 days:[
  ["Peito e costas","10x10 pareado","chest-press-machine 10x10 75; lat-pulldown 10x10 75; incline-dumbbell-fly 3x10-12 60; single-arm-db-row 3x10-12 60"],
  ["Pernas e abdômen","10x10 no agachamento","squat 10x10 90; leg-curl 10x10 75; hanging-leg-raise 3x12-15 60; standing-calf-raise 3x15 60"],
  ["Braços e ombros","10x10 em braços","dips 10x10 75; incline-db-curl 10x10 75; lateral-raise 3x12-15 60; dumbbell-reverse-fly 3x12-15 60"]
 ]},
{id:"phul", name:"Força e hipertrofia 4 dias", goal:["Força","Hipertrofia"], level:"Intermediário", dpw:4, dur:"70–80 min", equip:"Academia completa",
 desc:"Dois dias de força e dois de hipertrofia divididos em superior e inferior (no estilo PHUL). Bom para quem quer ficar forte e grande ao mesmo tempo.",
 sched:[0,1,-1,2,3,-1,-1],
 days:[
  ["Superior força","Pesado","bench-press 4x3-5 180; barbell-row 4x3-5 180; seated-db-press 3x6-10 120; lat-pulldown 3x6-10 120; barbell-curl 3x6-10 75; skull-crusher 3x6-10 75"],
  ["Inferior força","Pesado","squat 4x3-5 180; deadlift 3x3-5 210; leg-press 4x10-15 120; leg-curl 4x6-10 75; standing-calf-raise 4x6-10 60"],
  ["Superior hipertrofia","Volume","incline-db-press 4x8-12 120; cable-fly 3x8-12 75; seated-cable-row 4x8-12 90; single-arm-db-row 3x8-12 90; lateral-raise 4x10-15 60; incline-db-curl 4x8-12 60; tricep-pushdown 4x8-12 60"],
  ["Inferior hipertrofia","Volume","front-squat 4x8-12 150; walking-lunge 3x10-12 90; leg-extension 4x10-15 60; seated-leg-curl 4x10-15 60; seated-calf-raise 4x10-15 60"]
 ]},
{id:"bro5", name:"Um músculo por dia (5 dias)", goal:["Hipertrofia"], level:"Intermediário", dpw:5, dur:"60 min", equip:"Academia completa",
 desc:"O clássico split de fisiculturismo: peito, costas, ombros, braços e pernas, cada um no seu dia, com muito volume e bomba muscular.",
 sched:[0,1,2,3,4,-1,-1],
 days:[
  ["Peito","Peito completo","bench-press 4x6-10 150; incline-db-press 4x8-12 120; machine-chest-fly 3x12-15 75; dips 3x8-12 90; cable-fly 3x15 60"],
  ["Costas","Largura e espessura","pull-up 4x6-10 150; barbell-row 4x8-10 120; lat-pulldown 3x10-12 90; seated-cable-row 3x10-12 90; straight-arm-pulldown 3x12-15 60"],
  ["Ombros","Deltoides 3D","seated-db-press 4x8-10 120; lateral-raise 4x12-15 60; cable-lateral-raise 3x12-15 60; machine-reverse-fly 4x12-15 60; db-shrug 3x10-12 60"],
  ["Braços","Bíceps, tríceps e antebraço","barbell-curl 4x8-12 75; skull-crusher 4x8-12 75; incline-db-curl 3x10-12 60; cable-overhead-tricep-extension 3x10-12 60; hammer-curl 3x10-12 60; tricep-pushdown 3x12-15 60"],
  ["Pernas","Quadríceps, posteriores e panturrilha","squat 4x6-10 180; leg-press 4x10-12 120; romanian-deadlift 3x8-10 150; leg-extension 3x12-15 60; leg-curl 3x12-15 60; standing-calf-raise 5x10-15 60"]
 ]},
{id:"arnold", name:"Split do Arnold 6 dias", goal:["Hipertrofia"], level:"Avançado", dpw:6, dur:"75–90 min", equip:"Academia completa",
 desc:"Peito com costas, ombros com braços, pernas. Repete duas vezes na semana. Muito volume, pensado para quem já tem anos de treino e recupera bem.",
 sched:[0,1,2,3,4,5,-1],
 days:[
  ["Peito e costas","Superséries antagonistas","bench-press 4x6-10 120; pull-up 4x6-10 120; incline-db-press 3x8-12 90; t-bar-row 3x8-12 90; db-fly 3x12 60; straight-arm-pulldown 3x12 60"],
  ["Ombros e braços","Deltoides, bíceps e tríceps","ohp 4x6-10 120; lateral-raise 4x12-15 60; barbell-curl 4x8-12 60; close-grip-bench-press 4x8-12 90; preacher-curl 3x10-12 60; overhead-tricep-extension 3x10-12 60"],
  ["Pernas","Pernas e lombar","squat 4x6-10 180; leg-press 3x10-12 120; stiff-leg-deadlift 3x8-10 150; leg-curl 3x10-12 75; standing-calf-raise 5x10-15 60; crunches 3x20 45"],
  ["Peito e costas B","Volume","incline-bench-press 4x8-10 120; lat-pulldown 4x8-12 90; cable-fly 3x12-15 60; seated-cable-row 3x10-12 90; dips 3x10 75"],
  ["Ombros e braços B","Volume","seated-db-press 4x8-12 90; cable-lateral-raise 4x15 60; incline-db-curl 3x10-12 60; tricep-pushdown 3x12 60; hammer-curl 3x12 60; dumbbell-reverse-fly 3x15 60"],
  ["Pernas B","Unilateral","hack-squat 4x8-12 150; walking-lunge 3x12 90; romanian-deadlift 3x8-10 150; leg-extension 3x15 60; seated-calf-raise 4x15 60"]
 ]},
{id:"glute3", name:"Glúteos e pernas 3 dias", goal:["Glúteos","Hipertrofia"], level:"Intermediário", dpw:3, dur:"55–65 min", equip:"Academia completa",
 desc:"Foco em glúteo máximo e médio com hip thrust, terra romeno e unilaterais. Um dia de superiores mantém o resto do corpo.",
 sched:[0,-1,1,-1,2,-1,-1],
 days:[
  ["Glúteo e posterior","Hip thrust pesado","hip-thrust 4x6-10 150; romanian-deadlift 3x8-10 150; bulgarian-split-squat 3x10-12 90; seated-leg-curl 3x12-15 60; hip-abduction 3x15-20 45"],
  ["Superiores","Costas, ombros e braços","lat-pulldown 3x10-12 90; seated-cable-row 3x10-12 90; seated-db-press 3x10-12 90; lateral-raise 3x15 60; tricep-pushdown 2x12-15 60; bicep-curl 2x12 60"],
  ["Glúteo e quadríceps","Agachamento e unilateral","squat 4x8-10 150; walking-lunge 3x12 90; cable-kickback 3x12-15 60; leg-extension 3x12-15 60; hip-abduction 3x20 45; cable-crunch 3x12 60"]
 ]},
{id:"machines", name:"Só máquinas, 3 dias", goal:["Iniciante","Hipertrofia"], level:"Iniciante", dpw:3, dur:"45–55 min", equip:"Máquinas e cabos",
 desc:"Para começar com segurança ou para dias de academia lotada sem rack livre. Tudo guiado, fácil de aprender e de progredir.",
 sched:[0,-1,1,-1,2,-1,-1],
 days:[
  ["Máquinas A","Corpo inteiro","leg-press 3x10-12 120; chest-press-machine 3x10-12 90; chest-supported-machine-row 3x10-12 90; machine-shoulder-press 3x10-12 90; leg-curl 3x12 60; machine-seated-crunch 3x12-15 45"],
  ["Máquinas B","Corpo inteiro","hack-squat 3x10-12 120; lat-pulldown 3x10-12 90; machine-chest-fly 3x12-15 60; leg-extension 3x12-15 60; machine-reverse-fly 3x12-15 60; machine-bicep-curl 2x12 60; machine-triceps-extension 2x12 60"],
  ["Máquinas C","Corpo inteiro","smith-machine-squat 3x8-12 120; seated-cable-row 3x10-12 90; chest-press-machine 3x8-12 90; plate-loaded-lateral-raise 3x12-15 60; seated-leg-curl 3x12 60; machine-calf-raise 3x15 45"]
 ]},
{id:"home", name:"Halteres em casa 3 dias", goal:["Em casa","Iniciante"], level:"Iniciante", dpw:3, dur:"40–50 min", equip:"Halteres e banco",
 desc:"Só um par de halteres e um banco. Corpo inteiro em três treinos, para férias, viagens ou semanas sem academia.",
 sched:[0,-1,1,-1,2,-1,-1],
 days:[
  ["Casa A","Pernas e empurrar","db-goblet-squat 4x10-12 90; dumbbell-floor-press 3x10-12 90; seated-db-press 3x10-12 90; dumbbell-romanian-deadlift 3x10-12 90; lateral-raise 3x15 45; plank 3x45 45"],
  ["Casa B","Costas e puxar","bent-over-db-row 4x10-12 90; reverse-lunge 3x10 90; single-arm-db-row 3x10-12 75; dumbbell-reverse-fly 3x15 45; bicep-curl 3x12 45; dumbbell-hip-thrust 3x12 75"],
  ["Casa C","Corpo inteiro","bulgarian-split-squat 3x10 90; push-up 3xmax 75; chest-supported-db-row 3x12 75; arnold-press 3x10-12 75; overhead-tricep-extension 3x12 45; dumbbell-calf-raise 3x15 45"]
 ]},
{id:"calis", name:"Calistenia 3 dias", goal:["Em casa","Força"], level:"Intermediário", dpw:3, dur:"40–50 min", equip:"Barra fixa e paralelas",
 desc:"Peso do corpo, barra e paralelas. Progrida em repetições e depois em variações mais difíceis.",
 sched:[0,-1,1,-1,2,-1,-1],
 days:[
  ["Puxar","Barra e remada","pull-up 5x5-10 120; inverted-row 4x8-12 90; chin-ups 3x6-10 90; hanging-knee-raise 3x12-15 60; dead-hang 3x30-45 45"],
  ["Empurrar","Mergulho e flexões","dips 5x6-12 120; push-up 4x12-20 75; pike-push-ups 3x8-12 75; diamond-push-ups 3x10-15 60; hollow-body-hold 3x20-30 45"],
  ["Pernas e core","Unilateral","bulgarian-split-squat 4x10-12 90; walking-lunge 3x12 75; single-leg-romanian-deadlift 3x10 75; single-leg-calf-raise 3x15 45; hanging-leg-raise 3x10 60; side-plank 3x30 30"]
 ]},
{id:"core", name:"Abdômen e core", goal:["Abdômen"], level:"Todos", dpw:2, dur:"15–20 min", equip:"Academia completa", addon:true,
 desc:"Dois blocos curtos para encaixar no fim de qualquer treino. Flexão, anti extensão e anti rotação.",
 sched:[-1,-1,-1,-1,-1,-1,-1],
 days:[
  ["Core A","Flexão e anti extensão","cable-crunch 3x12-15 45; hanging-leg-raise 3x10-15 45; ab-wheel-rollout 3x8-12 45; side-plank 2x30-45 30"],
  ["Core B","Anti rotação e oblíquos","cable-pallof-press 3x10-12 45; decline-crunch 3x12-15 45; captains-chair-knee-raise 3x12-15 45; plank 2x45-60 30"]
 ]},
{id:"arms", name:"Especialização de braços", goal:["Braços","Hipertrofia"], level:"Intermediário", dpw:2, dur:"35–45 min", equip:"Academia completa", addon:true,
 desc:"Dois treinos extras de braços e antebraço para encaixar na semana sem atrapalhar o resto.",
 sched:[-1,-1,-1,-1,-1,-1,-1],
 days:[
  ["Braços A","Bíceps e tríceps pesados","barbell-curl 4x6-10 75; close-grip-bench-press 4x6-10 90; incline-db-curl 3x10-12 60; cable-overhead-tricep-extension 3x10-12 60; barbell-wrist-curl 3x15 45"],
  ["Braços B","Bomba","preacher-curl 3x10-12 60; tricep-pushdown 3x12-15 60; cable-hammer-curl 3x12-15 60; single-arm-tricep-pushdown 3x12-15 45; ez-bar-reverse-curl 3x12 45; db-reverse-wrist-curl 3x15 45"]
 ]},
/* treinos avulsos */
{id:"w-full30", single:true, name:"Corpo inteiro em 30 minutos", goal:["Rápido"], level:"Todos", dpw:1, dur:"30 min", equip:"Academia completa",
 desc:"Quando o tempo aperta. Cinco exercícios compostos, poucas séries, descanso curto.",
 days:[["Corpo inteiro 30 min","Rápido e completo","leg-press 3x10-12 90; lat-pulldown 3x10-12 75; chest-press-machine 3x10-12 75; seated-cable-row 2x12 60; lateral-raise 2x15 45"]]},
{id:"w-shoulders", single:true, name:"Ombros 3D", goal:["Ombros"], level:"Intermediário", dpw:1, dur:"45 min", equip:"Academia completa",
 desc:"Anterior, lateral e posterior. Para ombros mais largos e redondos.",
 days:[["Ombros 3D","Deltoides completo","seated-db-press 3x8-10 120; cable-lateral-raise 4x12-15 60; lateral-raise 3x15-20 45; machine-reverse-fly 3x15 45; face-pull 3x15 45; cable-upright-row 2x12 60"]]},
{id:"w-back", single:true, name:"Costas largas", goal:["Costas"], level:"Intermediário", dpw:1, dur:"50 min", equip:"Academia completa",
 desc:"Foco em dorsais e na aparência de V.",
 days:[["Costas largas","Dorsais","pull-up 4x6-10 150; lat-pulldown 3x10-12 90; one-arm-lat-pulldown 3x12 75; straight-arm-pulldown 3x12-15 60; chest-supported-machine-row 3x10-12 90"]]},
{id:"w-chest", single:true, name:"Peito sem supino deitado", goal:["Peito"], level:"Todos", dpw:1, dur:"45 min", equip:"Academia completa",
 desc:"Peito completo sem deitar no banco. Máquina, landmine, crossover e mergulho.",
 days:[["Peito sem supino","Peito","chest-press-machine 4x8-10 120; landmine-press 3x8-10 90; cable-fly 3x12-15 60; pec-deck 3x12-15 60; dips 3x8-12 90"]]},
{id:"w-quads", single:true, name:"Pernas com foco em quadríceps", goal:["Pernas"], level:"Intermediário", dpw:1, dur:"55 min", equip:"Academia completa",
 desc:"Agachamento, hack e extensora com amplitude grande.",
 days:[["Quadríceps","Pernas","hack-squat 4x8-10 150; leg-press 3x10-12 120; bulgarian-split-squat 3x10 90; leg-extension 4x12-15 60; sissy-squat 2x10-15 60"]]},
{id:"w-post", single:true, name:"Posterior e glúteo", goal:["Pernas","Glúteos"], level:"Intermediário", dpw:1, dur:"50 min", equip:"Academia completa",
 desc:"Dobradiça de quadril e flexão de joelho.",
 days:[["Posterior e glúteo","Cadeia posterior","romanian-deadlift 4x6-10 150; hip-thrust 3x8-12 120; leg-curl 3x10-12 75; seated-leg-curl 3x12-15 60; back-extension 3x12-15 60"]]},
{id:"w-arms", single:true, name:"Braços pump", goal:["Braços"], level:"Todos", dpw:1, dur:"40 min", equip:"Cabos e halteres",
 desc:"Superséries de bíceps e tríceps com descanso curto.",
 days:[["Braços pump","Bíceps e tríceps","cable-curl 3x12 45; tricep-pushdown 3x12 45; incline-db-curl 3x12 45; cable-overhead-tricep-extension 3x12 45; hammer-curl 3x12 45; bench-dips 2x15 45"]]},
{id:"w-core15", single:true, name:"Core em 15 minutos", goal:["Abdômen","Rápido"], level:"Todos", dpw:1, dur:"15 min", equip:"Peso do corpo",
 desc:"Circuito rápido sem equipamento.",
 days:[["Core 15 min","Abdômen","plank 3x45 30; reverse-crunches 3x15 30; bicycle-crunch 3x20 30; side-plank 2x30 20; dead-bug 2x12 30"]]},
{id:"w-forearm", single:true, name:"Antebraço e pegada", goal:["Braços"], level:"Todos", dpw:1, dur:"20 min", equip:"Halteres e barra",
 desc:"Para antebraços mais grossos e pegada que não falha na barra fixa.",
 days:[["Antebraço","Pegada","barbell-wrist-curl 3x15 45; db-reverse-wrist-curl 3x15 45; ez-bar-reverse-curl 3x12 60; dumbbell-farmers-walk 3x40 60; dead-hang 2x45 60"]]},
{id:"w-cardio", single:true, name:"Cardio de baixo impacto", goal:["Condicionamento"], level:"Todos", dpw:1, dur:"30 min", equip:"Esteira e bike",
 desc:"Para dias de descanso ativo. Registre os minutos em segundos no campo de tempo, ou use como lembrete.",
 days:[["Cardio leve","Condicionamento","incline-treadmill-walk 1x1200 0; stationary-bike 1x600 0"]]}
];
window.SUBS = {"bench-press":"chest-press-machine","incline-bench-press":"landmine-press","db-bench-press":"chest-press-machine","incline-db-press":"landmine-press","close-grip-bench-press":"dips","smith-machine-bench-press":"chest-press-machine","smith-machine-incline-bench-press":"landmine-press","paused-bench-press":"chest-press-machine","dumbbell-floor-press":"push-up","floor-press":"chest-press-machine","decline-bench-press":"dips","decline-bench-press-barbell":"dips"};
