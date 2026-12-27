

    // ===== STORAGE KEYS (PRESERVES ALL PREVIOUS DATA) =====
    const CFG_KEY = 'cindy_cfg_v8';
    const HIST_KEY = 'cindy_pwa_history_v1';
    const DIET_LOGS_KEY = 'cindy_diet_logs_v4';
    const DIET_GOAL_KEY = 'cindy_diet_goal_v4';
    const DIET_CUSTOM_KEY = 'cindy_diet_custom_v4';
    const HABITS_KEY = 'cindy_habits_v10';
    const BODY_METRICS_KEY = 'cindy_body_metrics_v11';
    const GEMINI_KEY_STORE = 'cindy_gemini_key_v11';
    const GEMINI_MODEL_CACHE = 'cindy_gemini_model_v12';
    const CUSTOM_COMBOS_KEY = 'cindy_custom_combos_v14';
    const CUSTOM_ROUTINES_KEY = 'cindy_custom_routines_v14';
    const state = {
      config: JSON.parse(localStorage.getItem(CFG_KEY) || 'null') || { pull: 5, push: 7, squat: 15, mins: 20, rest: 15, grip: 'chinup', weightKg: 72 },
      soundOn: true, voiceOn: true, vibOn: true,
      selectedDay: (new Date().getDay() + 6) % 7,
      coachAdapt: 'ai_auto',
      homePreviewSlug: null,
      prefer3DVideo: true,
      wakeLock: null,
      playerOpen: false, playerMode: 'guided', routineKey: 'tuesday',
      stepIdx: 0, timeLeft: 60, stepDur: 60, inRest: false, restLeft: 15,
      running: false, timerId: null, mountedSlug: null, activeElapsedSec: 0,
      cindyMove: 0, draftRound: { pull: 5, push: 7, squat: 15 }, rounds: [], shakeTimer: null
    };
    if (!state.config.weightKg) state.config.weightKg = 72;
    function localISO(d = new Date()) {
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }
    function getSelectedDayISO() {
      const now = new Date(), todayIdx = (now.getDay() + 6) % 7;
      const d = new Date(now); d.setDate(now.getDate() - todayIdx + state.selectedDay);
      return localISO(d);
    }
    function fmtTime(sec) {
      const s = Math.max(0, Math.floor(sec));
      return `${Math.floor(s / 60)}:${s % 60 < 10 ? '0' : ''}${s % 60}`;
    }
    // ===== ROUTINES & CRICKET/STRENGTH PROGRAMS =====
    const ROUTINES = {
      warmup: {
        title: 'Pre-Workout Warm-Up', mins: 3,
        steps: [
          { name: 'Arm & Wrist Circles', dur: 45, slug: 'arm-circles', equip: 'Bodyweight', cues: ['Stand tall, arms out to sides.', '10 circles forward, 10 backward, 15s wrist rolls.'], tip: 'Warms shoulders & wrists before gripping.' },
          { name: 'Bent-Knee Scapular Pulls', dur: 45, slug: 'scapular-pullups', equip: 'Low Rod', cues: ['Hang with knees bent behind you.', 'Keep arms straight; pull shoulder blades down 1s.'], tip: 'Activates lats and keeps neck relaxed.' },
          { name: 'Walkouts & Slow Push-Ups', dur: 45, slug: 'inchworm-walkout', equip: 'Yoga Mat', cues: ['Walk hands to high plank, look at floor.', 'Do 3–5 slow push-ups, walk back up.'], tip: 'Primes chest, triceps & core.' },
          { name: 'Tempo Air Squats', dur: 45, slug: 'air-squat', equip: 'Bodyweight', cues: ['10 slow air squats with 1s bottom pause.', 'Heels flat, chest upright.'], tip: 'Opens hips for Cindy or cricket.' }
        ]
      },
      tuesday: {
        title: 'Post-Cindy Mix', mins: 10,
        steps: [
          { name: 'Glute Bridges', dur: 60, slug: 'glute-bridge', equip: 'Yoga Mat', cues: ['Drive through heels, squeeze glutes 2s at top.'], tip: 'Relaxes hip flexors after squats.' },
          { name: 'Dead Bug Core', dur: 60, slug: 'dead-bug', equip: 'Yoga Mat', cues: ['Lower back pressed flat on mat, extend opposite arm & leg.'], tip: 'Zero neck strain core work.' },
          { name: 'Band Pull-Aparts', dur: 60, slug: 'band-pull-apart', equip: 'Resistance Band', cues: ['Palms up, pull band to chest, squeeze between blades.'], tip: 'Opens tight chest from push-ups.' },
          { name: 'Dumbbell Romanian Deadlift', dur: 60, slug: 'dumbbell-rdl', equip: 'Light Dumbbells', cues: ['Soft knees, flat back, push hips back until hamstrings stretch.'], tip: 'Strengthens posterior chain.' },
          { name: 'Band Face Pulls', dur: 60, slug: 'band-face-pull', equip: 'Resistance Band', cues: ['Pull to forehead, thumbs back, chin tucked.'], tip: 'Prevents neck & upper-back stiffness.' },
          { name: 'Bird-Dog Balance', dur: 60, slug: 'bird-dog', equip: 'Yoga Mat', cues: ['Extend opposite arm & leg without twisting hips, 2s hold.'], tip: 'Builds spine stability.' },
          { name: 'Dumbbell Scaption (30°)', dur: 60, slug: 'dumbbell-scaption', equip: 'Light Dumbbells', cues: ['Thumbs up, raise 30° forward to shoulder height, 3s lower.'], tip: 'Shoulder-safe strengthening.' },
          { name: 'Cat-Cow Spine Cool-Down', dur: 60, slug: 'cat-cow', equip: 'Yoga Mat', cues: ['Round between shoulder blades on exhale, gentle arch on inhale.'], tip: 'Flushes upper-back tension.' }
        ]
      },
      thursday: {
        title: 'Core & Shoulder Mix', mins: 10,
        steps: [
          { name: 'Thread the Needle', dur: 60, slug: 'thread-the-needle', equip: 'Yoga Mat', halfway: 'Switch sides slowly.', cues: ['Slide arm under, rest shoulder gently 30s/side.'], tip: 'Opens mid-back.' },
          { name: 'Forearm Plank', dur: 45, slug: 'forearm-plank', equip: 'Yoga Mat', cues: ['Elbows under shoulders, brace core & glutes.'], tip: 'Trunk endurance.' },
          { name: 'Band No-Money W-Pulls', dur: 60, slug: 'band-no-money', equip: 'Resistance Band', cues: ['Elbows tucked at waist, palms up, rotate out 2s hold.'], tip: 'Posture reset.' },
          { name: 'Dumbbell Reverse Lunges', dur: 60, slug: 'dumbbell-reverse-lunge', equip: 'Light Dumbbells', cues: ['Step back, lower gently, drive through front heel.'], tip: 'Balanced single-leg strength.' },
          { name: 'Side-Lying DB Ext. Rotation', dur: 60, slug: 'side-lying-external-rotation', equip: 'Mat + Light DB', halfway: 'Switch sides.', cues: ['Top elbow pinned to ribs, rotate forearm up slowly.'], tip: 'Rotator cuff armor.' },
          { name: 'Bent-Over DB Pause Row', dur: 60, slug: 'dumbbell-bent-over-row', equip: 'Light Dumbbells', cues: ['Row toward hips, hold 2s squeeze between blades.'], tip: 'Drive left arm equally.' },
          { name: 'Slow Bicycle Crunches', dur: 60, slug: 'bicycle-crunch', equip: 'Yoga Mat', cues: ['Fingertips light behind ears, slow controlled rotation.'], tip: 'Do not pull neck.' },
          { name: "Child's Pose Lat Reach", dur: 60, slug: 'childs-pose-lat-reach', equip: 'Yoga Mat', halfway: 'Walk hands to other side.', cues: ['Reach forward, walk hands right 30s, left 30s.'], tip: 'Decompresses lats.' }
        ]
      },
      cricket_bat: {
        title: 'Cricket Batting Power & Wrists', mins: 6,
        steps: [
          { name: 'Top-Hand Bat Swing Control', dur: 60, slug: 'bat-swing-control', equip: 'Bat / Light DB', cues: ['Leg-stump guard, open stance, head still over front knee.', 'Lead with high front elbow through off-side cover drive.'], tip: 'Builds top-hand bat control & crisp timing.' },
          { name: 'Band Rotational Off-Drive', dur: 60, slug: 'bat-rotational-drive', equip: 'Resistance Band', cues: ['Load back hip, stride forward, fire hips → ribs → hands.'], tip: 'Transfers ground force into bat speed.' },
          { name: 'Wrist Pronation & Flick Drill', dur: 45, slug: 'bat-wrist-roller', equip: 'Bat / Light DB', cues: ['Elbow pinned at 90°, rotate forearm smoothly palm up/down.'], tip: 'Heavy-bat wrist strength & late-cut snap.' },
          { name: 'Front-Foot Drive Lunge Hold', dur: 60, slug: 'bat-split-drive', equip: 'Bodyweight', halfway: 'Switch stride leg.', cues: ['Hold low front-foot drive with head aligned over front toe.'], tip: 'Prevents falling over on full yorkers.' },
          { name: 'Pallof Sweep Anti-Rotation', dur: 60, slug: 'bat-pallof-press', equip: 'Resistance Band', halfway: 'Face other side.', cues: ['Press band straight out at chest height, resist twist 2s.'], tip: 'Core stability for sweeps & reverse sweeps.' },
          { name: 'Explosive Crease Split-Pop', dur: 45, slug: 'bat-split-pop', equip: 'Bodyweight', cues: ['Drop 4 inches in batting stance, pop up onto balls of feet.'], tip: 'Quick first step for singles.' }
        ]
      },
      cricket_bowl: {
        title: 'Cricket Bowling Pace & Shoulder', mins: 6,
        steps: [
          { name: 'Band Overhead Bowling Whip', dur: 60, slug: 'bowl-overhead-pull', equip: 'Resistance Band', cues: ['Pull from high release point across opposite hip smoothly.'], tip: 'Trains lat-to-hip whip safely.' },
          { name: 'Single-Leg Front-Foot Brace', dur: 60, slug: 'bowl-front-brace', equip: 'Bodyweight', halfway: 'Switch landing leg.', cues: ['Land on firm front leg, hold 2s balance without knee cave.'], tip: 'Converts run-up speed into ball pace.' },
          { name: 'Hip-to-Shoulder Separation Coils', dur: 45, slug: 'bowl-hip-separation', equip: 'Bodyweight', cues: ['Keep hips square while coiling shoulders 45°, snap through.'], tip: 'Natural bowling torque.' },
          { name: '90/90 Overhead Cuff Armor', dur: 60, slug: 'bowl-cuff-90', equip: 'Resistance Band', halfway: 'Switch arms.', cues: ['Elbow at shoulder height, rotate forearm back, 3s lower.'], tip: 'Protects bowling shoulder during deceleration.' },
          { name: 'Side Plank + Hip Abduction', dur: 60, slug: 'bowl-side-plank', equip: 'Yoga Mat', halfway: 'Switch sides.', cues: ['Straight body line, lift top leg without hip drop.'], tip: 'Stops trunk collapse at release.' },
          { name: 'Glute-Ham Bridge March', dur: 60, slug: 'bowl-hamstring-march', equip: 'Yoga Mat', cues: ['Hold high bridge, alternate slow knee marches.'], tip: 'Protects hamstrings on follow-through.' }
        ]
      },
      strength: {
        title: 'Full-Body Strength Builder', mins: 8,
        steps: [
          { name: 'Tempo Pike Push-Ups', dur: 60, slug: 'str-pike-pushup', equip: 'Yoga Mat', cues: ['Inverted-V hips, lower head 2s, press strongly 1s.'], tip: 'Overhead shoulder & tricep strength.' },
          { name: 'Dumbbell Split Squat', dur: 60, slug: 'str-bulgarian-squat', equip: 'Dumbbells', halfway: 'Switch front leg.', cues: ['Long split stance, lower back knee 2s, drive front heel.'], tip: 'Single-leg power.' },
          { name: 'Iso Chin-Up + 4s Negative', dur: 60, slug: 'str-iso-chinup', equip: 'Low Rod', cues: ['Hold chin at bar 3s, lower over 4 full seconds.'], tip: 'Builds max pulling strength.' },
          { name: 'Dumbbell Floor Press', dur: 60, slug: 'str-floor-press', equip: 'Mat + Dumbbells', cues: ['Elbows at 45° tap mat gently, press up explosively.'], tip: 'Shoulder-safe heavy chest press.' },
          { name: 'Renegade Row + Plank Lock', dur: 60, slug: 'str-renegade-row', equip: 'Mat + Dumbbells', cues: ['Wide feet in plank, row DB to hip without twisting hips.'], tip: 'Back + anti-rotation core.' },
          { name: 'Loaded Farmer Hold + Calf Raise', dur: 60, slug: 'str-farmer-calf', equip: 'Dumbbells', cues: ['Shoulders packed down, rise onto toes, 1s pause.'], tip: 'Grip & ankle spring.' }
        ]
      },
      bodyweight: {
        title: 'Neck & Upper-Back Relief', mins: 6,
        steps: [
          { name: 'Chin Tucks (Neck Reset)', dur: 45, slug: 'chin-tucks', equip: 'Bodyweight', cues: ['Glide chin straight back, 3s hold, 8–10 reps.'], tip: 'Relieves forward-head strain.' },
          { name: 'Upper Trap Neck Tilt', dur: 60, slug: 'neck-tilt', equip: 'Bodyweight', halfway: 'Switch sides.', cues: ['Opposite shoulder down, gentle ear-to-shoulder tilt.'], tip: 'Never yank head.' },
          { name: 'Cat-Cow Upper Back', dur: 45, slug: 'cat-cow', equip: 'Yoga Mat', cues: ['Round between shoulder blades on exhale.'], tip: 'Loosens thoracic spine.' },
          { name: 'Thread the Needle', dur: 60, slug: 'thread-the-needle', equip: 'Yoga Mat', halfway: 'Switch sides.', cues: ['Slide arm under, rest shoulder gently 30s/side.'], tip: 'Opens rhomboids.' },
          { name: 'Wall Slides (W ↔ Y)', dur: 45, slug: 'wall-slides', equip: 'Wall', cues: ['Back on wall, slide arms W to Y with shoulders down.'], tip: 'Trains lower traps.' },
          { name: "Child's Pose Lat Reach", dur: 60, slug: 'childs-pose-lat-reach', equip: 'Yoga Mat', halfway: 'Walk hands to other side.', cues: ['Walk hands right 30s, left 30s with slow breaths.'], tip: 'Full-body decompression.' }
        ]
      }
    };
    const ROUTINE_META = {
      warmup:       { met: 4.0, muscles: ['Shoulders', 'Lats', 'Core'] },
      tuesday:      { met: 5.5, muscles: ['Glutes', 'Core', 'Upper Back', 'Shoulders'] },
      thursday:     { met: 5.8, muscles: ['Core', 'Quads', 'Glutes', 'Shoulders', 'Lats'] },
      cricket_bat:  { met: 5.4, muscles: ['Core', 'Shoulders', 'Quads', 'Glutes'] },
      cricket_bowl: { met: 6.0, muscles: ['Shoulders', 'Lats', 'Core', 'Glutes'] },
      strength:     { met: 6.4, muscles: ['Chest', 'Shoulders', 'Lats', 'Quads', 'Core'] },
      bodyweight:   { met: 2.8, muscles: ['Upper Back', 'Shoulders', 'Lats'] },
      cindy:        { met: 8.5, muscles: ['Lats', 'Chest', 'Shoulders', 'Quads', 'Core'] }
    };
    const DEFAULT_INDIAN_FOODS = [
      // Breakfast
      { id: 'bf_egg', cat: 'Breakfast', name: 'Boiled Egg', unit: '1 large egg', kcal: 78, p: 6.3, c: 0.6, f: 5.3 },
      { id: 'bf_omelette', cat: 'Breakfast', name: 'Masala Omelette', unit: '2 eggs', kcal: 195, p: 13, c: 2, f: 15 },
      { id: 'bf_eggbhurji', cat: 'Breakfast', name: 'Egg Bhurji', unit: '2 eggs', kcal: 210, p: 13.5, c: 3, f: 16 },
      { id: 'bf_milk', cat: 'Breakfast', name: 'Toned Milk', unit: '1 glass (250 ml)', kcal: 150, p: 7.5, c: 12, f: 7.5 },
      { id: 'bf_breadjam', cat: 'Breakfast', name: 'Bread with Jam', unit: '2 slices + 1 tbsp jam', kcal: 210, p: 5, c: 42, f: 2 },
      { id: 'bf_idli', cat: 'Breakfast', name: 'Idli (Plain / Millet)', unit: '2 medium pcs', kcal: 130, p: 4.2, c: 25, f: 0.9 },
      { id: 'bf_dosa', cat: 'Breakfast', name: 'Dosa (Plain / Millet)', unit: '1 medium dosa', kcal: 165, p: 4.5, c: 28, f: 3.8 },
      { id: 'bf_pesarattu', cat: 'Breakfast', name: 'Pesarattu (Moong Dosa)', unit: '1 medium pc', kcal: 165, p: 7.5, c: 24, f: 4 },
      { id: 'bf_ponganalu', cat: 'Breakfast', name: 'Ponganalu / Paniyaram', unit: '5 pieces', kcal: 195, p: 5, c: 32, f: 5 },
      { id: 'bf_uttappam', cat: 'Breakfast', name: 'Onion Uttappam', unit: '1 medium pc', kcal: 210, p: 5.5, c: 34, f: 5.5 },
      { id: 'bf_upma', cat: 'Breakfast', name: 'Rava / Millet Upma', unit: '1 bowl (180 g)', kcal: 220, p: 5.5, c: 36, f: 6 },
      { id: 'bf_poha', cat: 'Breakfast', name: 'Kanda Poha', unit: '1 bowl (180 g)', kcal: 230, p: 4.5, c: 40, f: 5.5 },
      { id: 'bf_chutney', cat: 'Breakfast', name: 'Peanut / Coconut Chutney', unit: '2 tbsp', kcal: 85, p: 2.5, c: 4, f: 6.5 },

      // Rice & Roti
      { id: 'rr_rice1', cat: 'Rice & Roti', name: 'Steamed White Rice', unit: '1 katori (150 g)', kcal: 195, p: 4, c: 43, f: 0.4 },
      { id: 'rr_riceplate', cat: 'Rice & Roti', name: 'White Rice (Full Plate)', unit: '1 plate (250 g)', kcal: 325, p: 6.5, c: 72, f: 0.7 },
      { id: 'rr_brownrice', cat: 'Rice & Roti', name: 'Brown / Millet Rice', unit: '1 katori (150 g)', kcal: 175, p: 4.5, c: 36, f: 1.5 },
      { id: 'rr_chapati', cat: 'Rice & Roti', name: 'Chapati / Phulka (No Oil)', unit: '1 medium pc', kcal: 105, p: 3.5, c: 20, f: 0.8 },
      { id: 'rr_gheechapati', cat: 'Rice & Roti', name: 'Chapati with Ghee/Oil', unit: '1 medium pc', kcal: 145, p: 3.5, c: 20, f: 5 },
      { id: 'rr_curdrice', cat: 'Rice & Roti', name: 'Curd Rice (Perugu Annam)', unit: '1 bowl (220 g)', kcal: 265, p: 8.5, c: 45, f: 5 },
      { id: 'rr_lemonrice', cat: 'Rice & Roti', name: 'Lemon Rice / Pulihora', unit: '1 bowl (200 g)', kcal: 290, p: 5.5, c: 49, f: 8 },
      { id: 'rr_biryani', cat: 'Rice & Roti', name: 'Chicken Biryani', unit: '1 regular plate', kcal: 560, p: 28, c: 62, f: 22 },

      // Vegetable Curries & Dal
      { id: 'cd_carrot', cat: 'Curries', name: 'Carrot Curry / Carrot Poriyal', unit: '1 katori (150 g)', kcal: 115, p: 2.2, c: 15, f: 5.2 },
      { id: 'cd_cabbage', cat: 'Curries', name: 'Cabbage Curry / Poriyal', unit: '1 katori (150 g)', kcal: 105, p: 2.5, c: 11, f: 5.5 },
      { id: 'cd_beans', cat: 'Curries', name: 'Green Beans Curry / Poriyal', unit: '1 katori (150 g)', kcal: 110, p: 2.8, c: 12, f: 5.4 },
      { id: 'cd_beetroot', cat: 'Curries', name: 'Beetroot Curry / Poriyal', unit: '1 katori (150 g)', kcal: 120, p: 2.5, c: 16, f: 5 },
      { id: 'cd_brinjal', cat: 'Curries', name: 'Brinjal Tomato Curry (Vankaya)', unit: '1 katori (150 g)', kcal: 130, p: 2.8, c: 13, f: 7.2 },
      { id: 'cd_bhindi', cat: 'Curries', name: 'Bhindi / Ladyfinger Fry (Bendakaya)', unit: '1 katori (150 g)', kcal: 135, p: 2.6, c: 12, f: 8 },
      { id: 'cd_potato', cat: 'Curries', name: 'Potato Curry / Aloo Fry', unit: '1 katori (150 g)', kcal: 210, p: 3, c: 28, f: 9.5 },
      { id: 'cd_mixedveg', cat: 'Curries', name: 'Mixed Veg Curry', unit: '1 katori (150 g)', kcal: 140, p: 3.5, c: 15, f: 7.2 },
      { id: 'cd_dal', cat: 'Curries', name: 'Dal / Tomato Pappu', unit: '1 katori (150 g)', kcal: 155, p: 8.5, c: 22, f: 3.5 },
      { id: 'cd_gongura', cat: 'Curries', name: 'Gongura Pappu', unit: '1 katori (150 g)', kcal: 160, p: 8.5, c: 21, f: 4 },
      { id: 'cd_sambar', cat: 'Curries', name: 'Sambar', unit: '1 katori (150 ml)', kcal: 105, p: 4.5, c: 15, f: 2.8 },
      { id: 'cd_rasam', cat: 'Curries', name: 'Rasam / Charu', unit: '1 katori (150 ml)', kcal: 45, p: 1.5, c: 7, f: 1.2 },
      { id: 'cd_curd', cat: 'Curries', name: 'Curd / Perugu (Homemade)', unit: '1 katori (150 g)', kcal: 95, p: 5.5, c: 7, f: 4.8 },
      { id: 'cd_majjiga', cat: 'Curries', name: 'Buttermilk / Majjiga', unit: '1 glass (250 ml)', kcal: 45, p: 2.5, c: 3.5, f: 2 },

      // Protein Curries
      { id: 'pr_eggcurry', cat: 'Protein', name: 'Egg Curry', unit: '2 eggs + gravy', kcal: 285, p: 14, c: 8, f: 21 },
      { id: 'pr_chicken', cat: 'Protein', name: 'Homestyle Chicken Curry', unit: '1 katori (150 g)', kcal: 265, p: 26, c: 6, f: 15 },
      { id: 'pr_tandoori', cat: 'Protein', name: 'Grilled / Tandoori Chicken', unit: '150 g boneless', kcal: 240, p: 34, c: 3, f: 9 },
      { id: 'pr_fish', cat: 'Protein', name: 'Fish Curry (Rohu / Catla)', unit: '1 katori (150 g)', kcal: 225, p: 24, c: 5, f: 12 },
      { id: 'pr_prawns', cat: 'Protein', name: 'Prawns Curry / Fry', unit: '1 katori (150 g)', kcal: 195, p: 24, c: 4, f: 9 },
      { id: 'pr_paneer', cat: 'Protein', name: 'Paneer Curry / Bhurji', unit: '1 katori (150 g)', kcal: 290, p: 14, c: 9, f: 22 },
      { id: 'pr_sprouts', cat: 'Protein', name: 'Boiled Chana / Moong Sprouts', unit: '1 bowl (120 g)', kcal: 165, p: 9.5, c: 26, f: 2.5 },

      // Snacks & Drinks
      { id: 'sn_tea', cat: 'Snacks', name: 'Milk Tea / Filter Coffee', unit: '1 cup (150 ml)', kcal: 90, p: 2.5, c: 13, f: 3.5 },
      { id: 'sn_black', cat: 'Snacks', name: 'Black Coffee / Green Tea', unit: '1 cup (No sugar)', kcal: 5, p: 0, c: 1, f: 0 },
      { id: 'sn_banana', cat: 'Snacks', name: 'Banana', unit: '1 medium pc', kcal: 105, p: 1.3, c: 27, f: 0.4 },
      { id: 'sn_apple', cat: 'Snacks', name: 'Apple / Guava', unit: '1 medium pc', kcal: 85, p: 1, c: 21, f: 0.3 },
      { id: 'sn_peanuts', cat: 'Snacks', name: 'Roasted Peanuts', unit: '1 handful (30 g)', kcal: 175, p: 7.5, c: 5.5, f: 14.5 }
    ];
    // ===== STORAGE HELPERS =====
    function loadHistory() { try { return JSON.parse(localStorage.getItem(HIST_KEY) || '[]'); } catch { return []; } }
    function loadDietGoal() { try { return JSON.parse(localStorage.getItem(DIET_GOAL_KEY)) || { kcal: 1800, prot: 110, carb: 190, fat: 55 }; } catch { return { kcal: 1800, prot: 110, carb: 190, fat: 55 }; } }
    function loadDietLogs() { try { return JSON.parse(localStorage.getItem(DIET_LOGS_KEY) || '{}'); } catch { return {}; } }
    function loadCustomFoods() { try { return JSON.parse(localStorage.getItem(DIET_CUSTOM_KEY) || '[]'); } catch { return []; } }
    function loadHabits() { try { return JSON.parse(localStorage.getItem(HABITS_KEY) || '{}'); } catch { return {}; } }
    function loadBodyMetrics() { try { return JSON.parse(localStorage.getItem(BODY_METRICS_KEY) || '[]'); } catch { return []; } }
    function loadCustomRoutines() { try { return JSON.parse(localStorage.getItem(CUSTOM_ROUTINES_KEY) || '{}'); } catch { return {}; } }
    Object.assign(ROUTINES, loadCustomRoutines());
    // ===== AUDIO, VOICE & HAPTICS =====
    let audioCtx = null;
    function getCtx() {
      if (!audioCtx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) audioCtx = new AC(); }
      if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
      return audioCtx;
    }
    function vib(p) { if (state.vibOn && navigator.vibrate) { try { navigator.vibrate(p); } catch {} } }
    function beep(freq = 880, dur = 0.12, type = 'sine', vol = 0.2) {
      if (!state.soundOn) return;
      try {
        const ctx = getCtx(); if (!ctx) return;
        const osc = ctx.createOscillator(), g = ctx.createGain();
        osc.type = type; osc.frequency.setValueAtTime(freq, ctx.currentTime);
        g.gain.setValueAtTime(vol, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(); osc.stop(ctx.currentTime + dur);
      } catch {}
    }
    function chime() { beep(660, 0.11, 'triangle'); setTimeout(() => beep(990, 0.18, 'triangle'), 110); vib([35, 45, 65]); }
    function speak(txt) {
      if (!state.voiceOn || !('speechSynthesis' in window)) return;
      try { window.speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(txt); u.rate = 1.03; window.speechSynthesis.speak(u); } catch {}
    }
    function toggleSound() {
      state.soundOn = !state.soundOn;
      document.getElementById('btnSoundQuick').innerHTML = state.soundOn
        ? '<svg class="svg-ico" viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>'
        : '<svg class="svg-ico" viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>';
    }
    function toggleVoice() { state.voiceOn = !state.voiceOn; document.getElementById('setVoiceBtn').textContent = `Voice: ${state.voiceOn ? 'ON' : 'OFF'}`; }
    function toggleVib() { state.vibOn = !state.vibOn; document.getElementById('setVibBtn').textContent = `Vibration: ${state.vibOn ? 'ON' : 'OFF'}`; }
    async function lockScreen() { try { if ('wakeLock' in navigator && !state.wakeLock) state.wakeLock = await navigator.wakeLock.request('screen'); } catch {} }
    function unlockScreen() { try { if (state.wakeLock) { state.wakeLock.release(); state.wakeLock = null; } } catch {} }
    function launchConfetti() {
      const c = document.getElementById('confettiCanvas'), ctx = c.getContext('2d');
      c.width = window.innerWidth; c.height = window.innerHeight;
      const cols = ['#10b981', '#f59e0b', '#38bdf8', '#8b5cf6'];
      const pcs = Array.from({ length: 65 }, () => ({
        x: Math.random() * c.width, y: -20 - Math.random() * 100,
        w: 6 + Math.random() * 5, h: 4 + Math.random() * 5,
        c: cols[Math.floor(Math.random() * cols.length)],
        vx: (Math.random() - 0.5) * 4, vy: 3 + Math.random() * 4, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.2
      }));
      let f = 0;
      (function loop() {
        ctx.clearRect(0, 0, c.width, c.height);
        pcs.forEach(p => { p.x += p.vx; p.y += p.vy; p.r += p.vr; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.w/2, -p.h/2, p.w, p.h); ctx.restore(); });
        if (++f < 110) requestAnimationFrame(loop); else ctx.clearRect(0, 0, c.width, c.height);
      })();
    }
    function calcGuidedBurn(routineKey, activeSeconds) {
      const meta = ROUTINE_META[routineKey] || { met: 4.5 };
      const wt = state.config.weightKg || 72;
      return Math.max(5, Math.round((meta.met * 3.5 * wt / 200) * Math.max(0.5, activeSeconds / 60)));
    }
    function calcCindyBurn(rounds, totalReps, activeSeconds) {
      const wt = state.config.weightKg || 72;
      const timeBurn = (8.5 * 3.5 * wt / 200) * Math.max(1, activeSeconds / 60);
      const repBurn = rounds * 16 + totalReps * 0.45;
      return Math.min(520, Math.max(30, Math.round(Math.max(timeBurn, repBurn))));
    }
    function computeMuscleRecovery(hist = loadHistory()) {
      const groups = ['Chest', 'Lats', 'Shoulders', 'Core', 'Quads', 'Glutes', 'Upper Back'];
      const fatigue = {}; groups.forEach(g => fatigue[g] = 0);
      const nowMs = Date.now();
      hist.forEach(h => {
        const dt = h.isoDate ? new Date(h.isoDate + 'T12:00:00').getTime() : h.id;
        const hrsAgo = Math.max(0, (nowMs - dt) / 3600000);
        if (hrsAgo > 72) return;
        const decay = 1 - (hrsAgo / 72);
        const kc = getEntryBurnKcal(h), intensity = h.type === 'cindy' ? 56 : h.via === 'activity' ? Math.min(30, kc * 0.12) : h.routineKey === 'bodyweight' ? 5 : Math.min(45, kc * 0.3);
        const mList = h.muscles || (ROUTINE_META[h.routineKey || 'cindy'] || { muscles: ['Core'] }).muscles;
        mList.forEach(m => {
          const key = (m === 'Rhomboids' || m === 'Rear Delts' || m === 'Neck') ? 'Upper Back'
            : (m === 'Hamstrings' ? 'Glutes' : (m === 'Biceps' ? 'Lats' : (m === 'Triceps' ? 'Chest' : (m === 'Rotator Cuff' || m === 'Forearms' ? 'Shoulders' : m))));
          if (fatigue[key] !== undefined) fatigue[key] += intensity * decay;
        });
      });
      const rec = {};
      groups.forEach(g => rec[g] = Math.max(25, Math.min(100, Math.round(100 - fatigue[g]))));
      return rec;
    }
    const studio3DLoops = {};
    function stopStudio3D(key) { if (studio3DLoops[key]) { cancelAnimationFrame(studio3DLoops[key]); delete studio3DLoops[key]; } }
    const movekitMap = {};
    function toggleDaySteps() {
      const iso = getSelectedDayISO(), h = loadHabits();
      if (!h[iso]) h[iso] = { steps: false, water: 0 };
      h[iso].steps = !h[iso].steps;
      localStorage.setItem(HABITS_KEY, JSON.stringify(h));
      beep(820, 0.07); renderActivityTab();
    }
    function bumpDayWater() {
      const iso = getSelectedDayISO(), h = loadHabits();
      if (!h[iso]) h[iso] = { steps: false, water: 0 };
      h[iso].water = (h[iso].water >= 8) ? 0 : h[iso].water + 1;
      localStorage.setItem(HABITS_KEY, JSON.stringify(h));
      beep(760, 0.07); renderActivityTab();
    }
    // Workouts Drawer + Custom Builder
    const builderSlugs = new Set(['chinup', 'pushup', 'bat-swing-control', 'bowl-overhead-pull']);
    function openWorkoutsDrawer() {
      renderWorkoutsDrawer();
      document.getElementById('workoutsSheet').classList.add('open');
    }
    function closeWorkoutsDrawer() { document.getElementById('workoutsSheet').classList.remove('open'); }
    const dietState = { isoDate: localISO(), meal: 'Breakfast', cat: 'All', qty: 1 };
    function deleteDietEntry(eid) {
      const logs = loadDietLogs(); if (!logs[dietState.isoDate]) return;
      logs[dietState.isoDate] = logs[dietState.isoDate].filter(e => e.entryId !== eid);
      localStorage.setItem(DIET_LOGS_KEY, JSON.stringify(logs)); renderNutritionTab();
    }
    function exportDietCSV() {
      const logs = loadDietLogs(), rows = [['Date','Meal','Food','Portion','Calories','Protein_g']];
      Object.keys(logs).sort().forEach(d => logs[d].forEach(e => rows.push([d, e.meal, `"${e.name}"`, `"${e.unit}"`, e.kcal, e.p])));
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([rows.map(r => r.join(',')).join('\n')], { type: 'text/csv' }));
      a.download = 'cindy_indian_diet.csv'; a.click();
    }
    function startVoiceCoachInput() {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) return toast('Voice not supported.');
      const rec = new SR(); rec.lang = 'en-IN';
      rec.onresult = (ev) => { document.getElementById('coachChatInput').value = ev.results[0][0].transcript; sendCoachQuestion(); };
      rec.start();
    }
    function exportCSV() {
      const rows = [['Date', 'Workout', 'Calories', 'Rounds', 'TotalReps']];
      loadHistory().forEach(h => rows.push([h.date, `"${h.title || 'Cindy'}"`, h.kcal || 150, h.rounds || '', h.all || '']));
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([rows.map(r => r.join(',')).join('\n')], { type: 'text/csv' }));
      a.download = 'cindy_history.csv'; a.click();
    }
