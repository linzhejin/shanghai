/**
 * ECharts
 */
(async function(){
  'use strict';
  let d=[];
  try{const r=await fetch('data/sites.json');if(!r.ok)throw Error('HTTP '+r.status);d=await r.json()}
  catch(e){console.error('load failed:',e.message);return}
  function w(c,a){a=a||0;if(typeof echarts!=='undefined')c();else if(a<50)setTimeout(async function(){w(c,a+1)},200);else console.error('timeout')}
  w(function(){c(d);t(d)});
  function c(s){
    var el=document.getElementById('chart-category');if(!el)return;
    var m={};s.forEach(function(x){m[x.category]=(m[x.category]||0)+1});
    var cats=Object.keys(m),vals=Object.values(m);
    var cl={'红色印记':'#BE1E2D','创新前沿':'#1E5FBB','博物览胜':'#B8860B','城市地标':'#0F766E'};
    var cs=cats.map(function(x){return cl[x]||'#999'});
    var ch=echarts.init(el);
    ch.setOption({tooltip:{trigger:'axis'},grid:{left:12,right:12,top:12,bottom:24,containLabel:true},xAxis:{type:'category',data:cats,axisLabel:{fontSize:12,color:'#5C6B7A'},axisLine:{lineStyle:{color:'#E5E0D8'}},axisTick:{show:false}},yAxis:{type:'value',minInterval:1,max:4,axisLabel:{fontSize:11,color:'#B0A89E'},splitLine:{lineStyle:{color:'#ECE7DE',type:'dashed'}},axisLine:{show:false},axisTick:{show:false}},series:[{type:'bar',data:vals.map(function(v,i){return{value:v,itemStyle:{color:cs[i],borderRadius:[2,2,0,0]}}}),barWidth:'50%',label:{show:true,position:'top',fontSize:12,color:'#5C6B7A',fontWeight:600}}]});
    window.addEventListener('resize',function(){ch.resize()});
  }
  function t(s){
    var el=document.getElementById('chart-timeline');if(!el)return;
    var sorted=[...s].sort(function(a,b){if(a.date!==b.date)return a.date.localeCompare(b.date);return s.indexOf(a)-s.indexOf(b)});
    var names=s.map(function(x){return x.name});
    var xLabels=sorted.map(function(x){return x.date.slice(5)});
    var cl={'红色印记':'#BE1E2D','创新前沿':'#1E5FBB','博物览胜':'#B8860B','城市地标':'#0F766E'};
    var sm={'红色印记':'circle','创新前沿':'diamond','博物览胜':'triangle','城市地标':'rect'};
    var data=sorted.map(function(x,i){return{value:[i,x.name],itemStyle:{color:cl[x.category]},symbol:sm[x.category]||'circle'};});
    var ch=echarts.init(el);
    ch.setOption({tooltip:{trigger:'item',formatter:function(p){return p.name+'<br/>'+p.seriesName}},grid:{left:100,right:20,top:12,bottom:30},xAxis:{type:'category',data:xLabels,axisLabel:{fontSize:10,color:'#5C6B7A',rotate:30},axisLine:{lineStyle:{color:'#E5E0D8'}},axisTick:{show:false}},yAxis:{type:'category',data:names,axisLabel:{fontSize:10,color:'#5C6B7A',width:90,overflow:'truncate'},axisLine:{show:false},axisTick:{show:false},splitLine:{lineStyle:{color:'#ECE7DE',type:'dashed'}}},series:[{type:'line',data:data,symbolSize:12,lineStyle:{width:2,color:'#6B7280'},smooth:false,emphasis:{focus:'series'}}]});
    window.addEventListener('resize',function(){ch.resize()});
  }
})();
