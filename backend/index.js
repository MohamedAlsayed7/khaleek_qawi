const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const { nanoid } = require('nanoid');

const DB_PATH = path.join(__dirname, 'db.json');

function readDB(){
  if(!fs.existsSync(DB_PATH)) return { users: [], plans: [] };
  return JSON.parse(fs.readFileSync(DB_PATH,'utf8'));
}
function writeDB(data){
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

const app = express();
app.use(cors());
app.use(bodyParser.json());

app.get('/', (req,res)=> res.send({status:'ok', app:'Khaleek Qawi Backend'}));

app.post('/api/register', (req,res) => {
  const db = readDB();
  const user = req.body;
  user.id = nanoid();
  user.createdAt = new Date().toISOString();
  db.users.push(user);

  const plan = generatePlanForUser(user);
  plan.id = nanoid();
  plan.userId = user.id;
  plan.generatedAt = new Date().toISOString();
  db.plans.push(plan);
  writeDB(db);
  res.json({ user, plan });
});

app.get('/api/plan/:userId', (req,res)=>{
  const db = readDB();
  const plans = db.plans.filter(p=>p.userId === req.params.userId);
  if(plans.length===0) return res.status(404).json({error:'No plan found'});
  plans.sort((a,b)=> new Date(b.generatedAt) - new Date(a.generatedAt));
  res.json(plans[0]);
});

app.post('/api/update/:userId', (req,res)=>{
  const db = readDB();
  const user = db.users.find(u=>u.id===req.params.userId);
  if(!user) return res.status(404).json({error:'User not found'});
  const updates = req.body;
  Object.assign(user, updates);
  user.lastUpdated = new Date().toISOString();

  const plan = generatePlanForUser(user, true);
  plan.id = nanoid();
  plan.userId = user.id;
  plan.generatedAt = new Date().toISOString();
  db.plans.push(plan);
  writeDB(db);
  res.json({ user, plan });
});

app.get('/api/meta', (req,res)=>{
  const data = JSON.parse(fs.readFileSync(path.join(__dirname,'meta.json'),'utf8'));
  res.json(data);
});

// same generation logic as demo version (kept concise)
function generatePlanForUser(user, isUpdate=false){
  const age = user.age || 30;
  const height_cm = user.height_cm || 170;
  const weight_kg = user.weight_kg || 75;
  const goal = (user.goal || 'maintain').toLowerCase();
  const activity = (user.activity_level || 'moderate').toLowerCase();
  const prefs = user.dietary_preferences || [];
  const isFemale = user.gender && user.gender.toLowerCase()==='female';
  const s = isFemale ? -161 : 5;
  const bmr = 10 * weight_kg + 6.25 * height_cm - 5 * age + s;

  const activityMultipliers = {sedentary:1.2, light:1.375, moderate:1.55, active:1.725, very:1.9};
  const multiplier = activityMultipliers[activity] || 1.55;
  let calories = Math.round(bmr * multiplier);
  if(goal==='lose') calories -= 500;
  if(goal==='gain') calories += 400;

  const meta = JSON.parse(fs.readFileSync(path.join(__dirname,'meta.json'),'utf8'));
  let chosenDiet = 'balanced';
  for(const d of meta.diets){
    if(prefs.map(x=>x.toLowerCase()).includes(d.key)) { chosenDiet = d.key; break; }
  }

  const dietMacros = {
    keto: {carbs:5, protein:25, fat:70},
    mediterranean: {carbs:40, protein:20, fat:40},
    vegan: {carbs:55, protein:18, fat:27},
    paleo: {carbs:35, protein:30, fat:35},
    intermittent_fasting: {carbs:40, protein:25, fat:35},
    low_carb: {carbs:30, protein:30, fat:40},
    low_fat: {carbs:55, protein:20, fat:25},
    balanced: {carbs:50, protein:20, fat:30}
  };
  const macros = dietMacros[chosenDiet] || dietMacros['balanced'];

  const protein_g = Math.round((calories * (macros.protein/100)) / 4);
  const carbs_g = Math.round((calories * (macros.carbs/100)) / 4);
  const fats_g = Math.round((calories * (macros.fat/100)) / 9);

  let exercises = [];
  if(goal==='lose'){
    exercises = meta.exercises.filter(e=>['cardio','hiit','full_body'].includes(e.type));
  } else if(goal==='gain'){
    exercises = meta.exercises.filter(e=>['strength','hypertrophy','compound'].includes(e.type));
  } else {
    exercises = meta.exercises.filter(e=>['mobility','strength','cardio','full_body'].includes(e.type));
  }

  let daysPerWeek = 4;
  if(activity==='sedentary') daysPerWeek = 3;
  else if(activity==='very') daysPerWeek = 6;
  else if(goal==='gain') daysPerWeek = 5;

  const weeklyWorkouts = [];
  for(let d=0; d<daysPerWeek; d++){
    const workout = {
      day: d+1,
      duration_min: goal==='lose'? 40 : 60,
      focus: d%2===0? 'Upper/Full' : 'Lower/Cardio',
      exercises: []
    };
    const pool = exercises.slice();
    for(let i=0;i<4;i++){
      const pick = pool[Math.floor(Math.random()*pool.length)];
      workout.exercises.push(pick);
    }
    weeklyWorkouts.push(workout);
  }

  const plan = {
    summary: {
      calories,
      macros: { protein_g, carbs_g, fats_g },
      chosenDiet,
      daysPerWeek,
      goal
    },
    meals: generateMealsOutline(chosenDiet, calories),
    workouts: weeklyWorkouts,
    notes: "Demo plan. Consult professionals for medical advice."
  };
  return plan;
}

function generateMealsOutline(dietKey, calories){
  const templates = {
    keto: [
      "Breakfast: Eggs + avocado + spinach",
      "Lunch: Grilled chicken with leafy salad and olive oil",
      "Snack: Cheese & nuts",
      "Dinner: Salmon with buttered broccoli"
    ],
    mediterranean: [
      "Breakfast: Greek yogurt + fruits + oats",
      "Lunch: Quinoa salad with vegetables and feta",
      "Snack: Hummus + veggie sticks",
      "Dinner: Grilled fish with olives and roasted vegetables"
    ],
    vegan: [
      "Breakfast: Smoothie bowl (banana, berries, plant protein)",
      "Lunch: Lentil salad with quinoa",
      "Snack: Almonds + apple",
      "Dinner: Tofu stir-fry with brown rice"
    ],
    paleo: [
      "Breakfast: Omelette with veggies",
      "Lunch: Beef salad with sweet potato",
      "Snack: Mixed nuts (no peanuts)",
      "Dinner: Roasted chicken with veggies"
    ],
    balanced: [
      "Breakfast: Oats + milk + banana + protein",
      "Lunch: Chicken, brown rice, mixed veg",
      "Snack: Yogurt + berries",
      "Dinner: Lean beef or fish, sweet potato, salad"
    ]
  };
  return templates[dietKey] || templates['balanced'];
}

app.listen(process.env.PORT || 4000, ()=> console.log('Khaleek Qawi backend running'));
