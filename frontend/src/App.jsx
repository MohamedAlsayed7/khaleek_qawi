import React, {useState, useEffect} from 'react';
import axios from 'axios';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export default function App(){
  const [step,setStep] = useState('form');
  const [form,setForm] = useState({ name:'', age:25, gender:'male', height_cm:170, weight_kg:75, goal:'maintain', activity_level:'moderate', dietary_preferences:[], restrictions:[]});
  const [user,setUser] = useState(null);
  const [plan,setPlan] = useState(null);

  async function register(){
    const resp = await axios.post(`${API}/api/register`, form);
    setUser(resp.data.user);
    setPlan(resp.data.plan);
    setStep('plan');
  }

  async function updatePlan(){
    const resp = await axios.post(`${API}/api/update/${user.id}`, { weight_kg: form.weight_kg, height_cm: form.height_cm });
    setPlan(resp.data.plan);
    alert('Plan updated');
  }

  if(step==='form') return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-4">Khaleek Qawi — Stay Strong</h1>
      <div className="space-y-3">
        <input className="input" placeholder="Name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} />
        <div className="flex gap-2">
          <input className="input" type="number" value={form.age} onChange={e=>setForm({...form,age:Number(e.target.value)})} />
          <select className="input" value={form.gender} onChange={e=>setForm({...form,gender:e.target.value})}><option value="male">Male</option><option value="female">Female</option></select>
        </div>
        <div className="flex gap-2">
          <input className="input" type="number" value={form.height_cm} onChange={e=>setForm({...form,height_cm:Number(e.target.value)})} placeholder="Height cm" />
          <input className="input" type="number" value={form.weight_kg} onChange={e=>setForm({...form,weight_kg:Number(e.target.value)})} placeholder="Weight kg" />
        </div>
        <select className="input" value={form.goal} onChange={e=>setForm({...form,goal:e.target.value})}>
          <option value="lose">Lose</option><option value="gain">Gain</option><option value="maintain">Maintain</option>
        </select>
        <select className="input" value={form.activity_level} onChange={e=>setForm({...form,activity_level:e.target.value})}>
          <option value="sedentary">Sedentary</option><option value="light">Light</option><option value="moderate">Moderate</option><option value="active">Active</option><option value="very">Very</option>
        </select>
        <input className="input" placeholder="Dietary preferences (comma separated: vegan,keto)" onChange={e=>setForm({...form,dietary_preferences:e.target.value.split(',').map(s=>s.trim()).filter(Boolean)})} />
        <div className="flex gap-2">
          <button className="btn" onClick={register}>Generate Plan</button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold">Plan for {user.name}</h1>
      <pre className="bg-gray-100 p-4 rounded mt-2">{JSON.stringify(plan.summary,null,2)}</pre>
      <h3 className="mt-4 font-semibold">Meals</h3>
      <ul className="list-disc ml-6">{plan.meals.map((m,i)=>(<li key={i}>{m}</li>))}</ul>
      <h3 className="mt-4 font-semibold">Workouts</h3>
      {plan.workouts.map(w=>(
        <div key={w.day} className="border p-3 rounded mt-2">
          <strong>Day {w.day} — {w.focus}</strong>
          <ul className="ml-4">{w.exercises.map((ex,i)=>(<li key={i}>{ex.name} — {ex.instructions}</li>))}</ul>
        </div>
      ))}
      <div className="mt-4">
        <input className="input" type="number" value={form.weight_kg} onChange={e=>setForm({...form,weight_kg:Number(e.target.value)})} />
        <button className="btn ml-2" onClick={updatePlan}>Update & Re-generate Plan</button>
      </div>
    </div>
  );
}
