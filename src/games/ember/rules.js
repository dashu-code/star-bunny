// 余烬航线：单人每站有一个备用舱，不引入堡垒的炮塔和中枢。
const emberRules = {
 start:embark, tick:voyageTick,
 prepare(f,v,ch,n){s.spares=n===1?1:0}
};
