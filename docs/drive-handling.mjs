/* Lightweight arcade handling inspired by Drive Game's fixed-step simulation and per-surface grip.
 * Original implementation; no upstream code, tracks, or art. Not a model of real Festiva dynamics. */
export const FRAME_STEP = 1 / 120;
export const DRY_LIMIT_KPH = 110;
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
const ease=(value,target,rate,dt)=>value+(target-value)*(1-Math.exp(-rate*dt));
export const newHandling=(yaw=0)=>({yaw, speed:0, slip:0, steer:0, yawRate:0, reverse:0});
export function stepHandling(car,{gas,brake,steer,offroad,wet},dt=FRAME_STEP) {
 const grip=offroad?.47:wet?.69:1;
 car.steer=ease(car.steer,clamp(steer,-1,1),steer?8.4:12.5,dt);
 const start=car.speed;
 // A brief stop under braking prevents a tap from accidentally engaging reverse.
 if(brake){
  if(start>.15){car.speed=Math.max(0,start-8.7*grip*dt);car.reverse=0;}
  else{
   car.reverse+=dt;
   if(car.reverse>.38)car.speed=Math.max(-7,start-3.7*dt);
   else car.speed=0;
  }
 }else{
  car.reverse=0;
  if(gas){car.speed=start<-.15?Math.min(0,start+7.5*dt):start+(6.85-Math.max(0,start)*.14)*dt;}
  else car.speed=start*Math.exp(-(offroad?1.15:.40)*dt);
  if(Math.abs(car.speed)<.075&&!gas)car.speed=0;
 }
 const cap=(offroad?43:DRY_LIMIT_KPH)/3.6;
 if(car.speed>cap)car.speed=offroad?Math.max(cap,car.speed-10*dt):cap;
 const speed=Math.abs(car.speed), sign=Math.sign(car.speed);
 // Consume less steering angle at speed, retain a little lateral movement in low grip.
 const slipAngle=car.steer*.44/(1+speed*.082);
 const targetYaw=clamp(car.speed/2.30*Math.tan(slipAngle),-1.32,1.32)*grip;
 car.yawRate=ease(car.yawRate,targetYaw,speed>.18?9*grip:16,dt);
 if(speed>.10)car.yaw=Math.atan2(Math.sin(car.yaw+car.yawRate*dt),Math.cos(car.yaw+car.yawRate*dt));
 const push=clamp(-car.steer*Math.pow(speed/16,1.38)*(wet?1.02:.46)*(offroad?1.65:1),-2.8,2.8)*sign;
 car.slip=ease(car.slip,push,6*grip,dt);
 const sin=Math.sin(car.yaw),cos=Math.cos(car.yaw);
 return {dx:(-sin*car.speed+cos*car.slip)*dt,dz:(-cos*car.speed-sin*car.slip)*dt,kph:car.speed*3.6};
}

