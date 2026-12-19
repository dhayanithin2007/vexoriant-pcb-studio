export type Project = { id: string; name: string; type: string; updatedAt: string; status: string };
export const starterProjects: Project[] = [
 {id:"starter-esp32",name:"ESP32 Sensor Node",type:"IoT · 2-layer PCB",updatedAt:"Starter template",status:"Template"},
 {id:"starter-power",name:"5V Regulated Power Supply",type:"Power electronics · 2-layer PCB",updatedAt:"Starter template",status:"Template"},
 {id:"starter-led",name:"LED Driver Board",type:"Lighting · 2-layer PCB",updatedAt:"Starter template",status:"Template"}
];
export const components = [
 {name:"Resistor",category:"Passive",detail:"Through-hole / SMD · common values",symbol:"R"},
 {name:"Capacitor",category:"Passive",detail:"Ceramic, electrolytic and tantalum",symbol:"C"},
 {name:"LED",category:"Optoelectronics",detail:"Indicator and lighting LEDs",symbol:"D"},
 {name:"Diode",category:"Semiconductor",detail:"Rectifier and signal diodes",symbol:"D"},
 {name:"NPN Transistor",category:"Semiconductor",detail:"General-purpose switching",symbol:"Q"},
 {name:"MOSFET",category:"Semiconductor",detail:"Power switching device",symbol:"Q"},
 {name:"Op-Amp",category:"Integrated circuits",detail:"Analog signal conditioning",symbol:"U"},
 {name:"ESP32 Module",category:"Microcontrollers",detail:"Wi-Fi and Bluetooth MCU module",symbol:"U"},
 {name:"ATmega328P",category:"Microcontrollers",detail:"8-bit AVR microcontroller",symbol:"U"},
 {name:"Terminal Block",category:"Connectors",detail:"Screw terminal connector",symbol:"J"},
 {name:"Pin Header",category:"Connectors",detail:"2.54 mm pin header",symbol:"J"},
 {name:"Voltage Regulator",category:"Power",detail:"Linear regulator footprint family",symbol:"U"}
];
export const lessons = [
 {level:"BEGINNER",title:"PCB fundamentals",description:"Understand layers, copper, solder mask, silkscreen and board thickness.",time:"18 min"},
 {level:"BEGINNER",title:"Reading circuit schematics",description:"Learn symbols, reference designators, nets and connection rules.",time:"25 min"},
 {level:"INTERMEDIATE",title:"Component footprints",description:"Choose footprints and understand pad pitch, drill size and clearances.",time:"32 min"},
 {level:"INTERMEDIATE",title:"Routing a two-layer board",description:"Plan placement, ground return paths, traces and vias.",time:"40 min"}
];