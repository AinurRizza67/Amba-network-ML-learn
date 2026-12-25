import { check, compact, numbers, numeric, slider, t, tex, variablesFromCode } from './helpers';
import type { Lesson } from './types';

export const typesLesson: Lesson = {
  id: 'types',
  title: t('Data types', 'Tipe data'),
  goal: t('Turn one type into another.', 'Mengubah satu tipe menjadi tipe lain.'),
  scene: 'vars',
  data: {
    items: [
      ['raw', 'str', '"28"'],
      ['age', 'int', '28'],
      ['height', 'float', '1.72'],
      ['has_label', 'bool', 'True'],
      ['pixels', 'list', '[0, 255]'],
      ['person', 'dict', '{"age": 28}'],
    ],
    focus: -1,
  },
  brief: [
    { text: t('The type decides what you can do with a value. Numbers can be added, while text is joined.', 'Tipe menentukan apa yang bisa dilakukan pada sebuah nilai. Angka bisa dijumlahkan, sedangkan teks disambung.'), data: { focus: 1 } },
    { text: t('Data read from a file often arrives as text. "28" has quotes, so it is a str, not a number.', 'Data dari file sering masuk sebagai teks. "28" punya tanda kutip, jadi tipenya str, bukan angka.'), data: { focus: 0 } },
    { text: t('A list holds many values in order. A dict holds pairs of keys and values.', 'List menampung banyak nilai secara berurutan. Dict menampung pasangan kunci dan nilai.'), data: { focus: 4 } },
    { text: t('Use int(), float(), str(), and bool() to convert.', 'Pakai int(), float(), str(), dan bool() untuk mengubah tipe.'), data: { focus: 2 } },
  ],
  formula: [
    { tex: tex`\text{"28"} + \text{"1"} = \text{"281"}`, note: t('Two pieces of text are joined.', 'Dua teks disambung.') },
    { tex: tex`\text{int}(\text{"28"}) + 1 = 29`, note: t('After converting, Python can do the math.', 'Setelah diubah, Python bisa menghitungnya.') },
    { tex: tex`\text{int}(3.9) = 3`, note: t('int() cuts off the decimals. It does not round.', 'int() membuang angka di belakang koma, bukan membulatkan.') },
  ],
  live: variablesFromCode,
  probe: 'viz = {"items": [[n, type(v).__name__, repr(v)] for n, v in [("raw_age", raw_age), ("age", age), ("raw_height", raw_height), ("height", height), ("next_year", next_year)]]}',
  task: [
    t('Convert raw_age to an int.', 'Ubah raw_age menjadi int.'),
    t('Convert raw_height to a float.', 'Ubah raw_height menjadi float.'),
  ],
  starter: 'raw_age = "28"\nraw_height = "1.72"\n\nage = ___(raw_age)\nheight = ___(raw_height)\nnext_year = age + 1\n\nprint(next_year, type(age))\nprint(height, type(height))\n',
  solution: 'raw_age = "28"\nraw_height = "1.72"\n\nage = int(raw_age)\nheight = float(raw_height)\nnext_year = age + 1\n\nprint(next_year, type(age))\nprint(height, type(height))\n',
  checks: [
    check('type(age) is int and age == int(raw_age)', 'age is an int', 'age bertipe int'),
    check('type(height) is float and height == float(raw_height)', 'height is a float', 'height bertipe float'),
    check('next_year == age + 1', 'next_year is one more than age', 'next_year satu lebih besar dari age'),
  ],
  hints: [
    t('Write the name of the type you want in front of the parentheses.', 'Tulis nama tipe yang kamu mau di depan tanda kurung.'),
    t('Whole numbers use int. Numbers with a decimal point use float.', 'Bilangan bulat memakai int. Bilangan dengan titik desimal memakai float.'),
  ],
};

const grades = [
  ['score >= 85', 85, 'A'],
  ['score >= 70', 70, 'B'],
  ['else', null, 'C'],
];

export const conditionsLesson: Lesson = {
  id: 'conditions',
  title: t('Conditions: if, elif, else', 'Kondisi: if, elif, else'),
  goal: t('Let the program choose a path.', 'Membuat program memilih jalan.'),
  scene: 'branch',
  data: { value: 76, branches: grades },
  brief: [
    { text: t('An if runs its indented block only when the condition is True.', 'Perintah if menjalankan blok yang menjorok hanya jika kondisinya True.'), data: { value: 92 } },
    { text: t('elif is checked only when every condition above it was False.', 'elif baru diperiksa jika semua kondisi di atasnya False.'), data: { value: 76 } },
    { text: t('else catches everything that is left. Only one branch ever runs.', 'else menangkap semua sisanya. Hanya satu cabang yang dijalankan.'), data: { value: 40 } },
    { text: t('Compare with ==, !=, <, <=, >, and >=. A single = stores a value and does not compare.', 'Bandingkan dengan ==, !=, <, <=, >, dan >=. Satu tanda = menyimpan nilai, bukan membandingkan.'), data: { value: 76 } },
  ],
  formula: [
    { tex: tex`g(s) = \begin{cases} A & s \ge 85 \\ B & 70 \le s < 85 \\ C & s < 70 \end{cases}`, note: t('One input, three possible paths.', 'Satu masukan, tiga kemungkinan jalan.') },
    { tex: ({ value }) => tex`g(${value}) = ${value >= 85 ? 'A' : value >= 70 ? 'B' : 'C'}`, note: t('Move the slider past 70 and 85.', 'Geser slider melewati 70 dan 85.') },
  ],
  sliders: [slider('value', t('Score', 'Skor'), 0, 100, 1, 76)],
  live: (analysis) => compact({ value: numeric(analysis.values?.score) }),
  probe: 'viz = {"value": score}',
  task: [
    t('Give grade "B" when the score is at least 70.', 'Beri grade "B" jika skornya minimal 70.'),
    t('Every other score gets grade "C".', 'Skor lainnya mendapat grade "C".'),
  ],
  starter: 'score = 76\n\nif score >= 85:\n    grade = "A"\nelif score >= ___:\n    grade = "B"\nelse:\n    grade = ___\n\nprint(score, grade)\n',
  solution: 'score = 76\n\nif score >= 85:\n    grade = "A"\nelif score >= 70:\n    grade = "B"\nelse:\n    grade = "C"\n\nprint(score, grade)\n',
  checks: [
    check('grade == ("A" if score >= 85 else "B" if score >= 70 else "C")', 'The grade fits the score', 'Grade sesuai dengan skornya'),
    check('isinstance(grade, str)', 'grade is text', 'grade berupa teks'),
  ],
  hints: [
    t('The elif line needs only the lower limit, because 85 and above was already handled.', 'Baris elif hanya butuh batas bawah, karena 85 ke atas sudah ditangani.'),
    t('Text needs quotes: "C".', 'Teks butuh tanda kutip: "C".'),
  ],
};

export const listsLesson: Lesson = {
  id: 'lists',
  title: t('Lists', 'List'),
  goal: t('Store many values and pick the ones you need.', 'Menyimpan banyak nilai dan mengambil yang diperlukan.'),
  scene: 'slots',
  data: { values: [12, 15, 11, 18, 20], start: 0, stop: 5 },
  brief: [
    { text: t('A list keeps values in order. The first position is index 0.', 'List menyimpan nilai secara berurutan. Posisi pertama adalah indeks 0.'), data: { start: 0, stop: 1 } },
    { text: t('Negative indexes count from the end, so -1 is the last value.', 'Indeks negatif dihitung dari belakang, jadi -1 adalah nilai terakhir.'), data: { start: 4, stop: 5 } },
    { text: t('A slice takes a range. values[1:4] starts at index 1 and stops before index 4.', 'Slice mengambil satu rentang. values[1:4] mulai dari indeks 1 dan berhenti sebelum indeks 4.'), data: { start: 1, stop: 4 } },
    { text: t('append adds one value at the end.', 'append menambah satu nilai di bagian akhir.'), data: { values: [12, 15, 11, 18, 20, 24], start: 5, stop: 6 } },
  ],
  formula: [
    { tex: tex`x = [x_0, x_1, \dots, x_{n-1}]`, note: t('A list of n values ends at index n minus 1.', 'List berisi n nilai berakhir di indeks n dikurangi 1.') },
    { tex: tex`|x[a:b]| = b - a`, note: t('A slice holds stop minus start values.', 'Sebuah slice berisi stop dikurangi start nilai.') },
  ],
  sliders: [slider('start', t('Start', 'Awal'), 0, 4, 1, 1), slider('stop', t('Stop', 'Akhir'), 1, 5, 1, 4)],
  live: (analysis) => compact({ values: numbers(analysis.values?.temperatures) }),
  probe: 'viz = {"values": temperatures, "start": len(temperatures) - 3, "stop": len(temperatures)}',
  task: [
    t('Take the first temperature.', 'Ambil suhu pertama.'),
    t('Add 24 to the end of the list.', 'Tambahkan 24 di akhir list.'),
    t('Take the last three temperatures with a slice.', 'Ambil tiga suhu terakhir dengan slice.'),
  ],
  starter: 'temperatures = [12, 15, 11, 18, 20]\n\nfirst = temperatures[___]\ntemperatures.append(___)\nrecent = temperatures[___:]\n\nprint(first)\nprint(recent)\nprint(len(temperatures))\n',
  solution: 'temperatures = [12, 15, 11, 18, 20]\n\nfirst = temperatures[0]\ntemperatures.append(24)\nrecent = temperatures[-3:]\n\nprint(first)\nprint(recent)\nprint(len(temperatures))\n',
  checks: [
    check('first == temperatures[0]', 'first is the value at index 0', 'first adalah nilai di indeks 0'),
    check('temperatures[-1] == 24', '24 is now the last value', '24 sekarang menjadi nilai terakhir'),
    check('recent == temperatures[-3:] and len(recent) == 3', 'recent holds the last three values', 'recent berisi tiga nilai terakhir'),
  ],
  hints: [
    t('Counting starts at 0.', 'Hitungan dimulai dari 0.'),
    t('A negative start counts from the end: [-3:].', 'Awal yang negatif dihitung dari belakang: [-3:].'),
  ],
};

const halving = (rate: number): number[] => {
  const losses = [1];
  while (losses[losses.length - 1] > 0.1 && losses.length < 12) losses.push(losses[losses.length - 1] * rate);
  return losses;
};

export const whileLesson: Lesson = {
  id: 'while',
  title: t('While loops', 'Perulangan while'),
  goal: t('Repeat until a goal is reached.', 'Mengulang sampai target tercapai.'),
  scene: 'repeat',
  data: { losses: halving(0.5), target: 0.1 },
  brief: [
    { text: t('A for loop knows how many turns it takes. A while loop repeats as long as its condition is True.', 'Perulangan for tahu berapa kali ia berputar. Perulangan while terus berputar selama kondisinya True.') },
    { text: t('Training works like this: keep going while the loss is above the target.', 'Training juga begitu: terus berjalan selama loss masih di atas target.') },
    { text: t('Something inside the block must change the condition. If nothing does, the loop never ends.', 'Sesuatu di dalam blok harus mengubah kondisinya. Kalau tidak, perulangan tidak pernah berakhir.'), data: { losses: halving(0.7) } },
  ],
  formula: [
    { tex: tex`L_{t+1} = \tfrac{1}{2} L_t`, note: t('Every turn cuts the loss in half.', 'Setiap putaran memotong loss menjadi setengah.') },
    { tex: tex`\text{while } L_t > \tau`, note: t('The condition is checked before every turn.', 'Kondisi diperiksa sebelum setiap putaran.') },
    { tex: ({ rate }) => tex`${rate.toFixed(1)}^{${halving(rate).length - 1}} = ${(rate ** (halving(rate).length - 1)).toFixed(3)}`, note: t('A slower drop needs more turns.', 'Penurunan yang lebih lambat butuh lebih banyak putaran.') },
  ],
  sliders: [slider('rate', t('Loss kept per turn', 'Sisa loss per putaran'), 0.2, 0.8, 0.1, 0.5)],
  fromSliders: ({ rate }) => ({ losses: halving(rate) }),
  live: (analysis) => compact({ target: numeric(analysis.values?.target) }),
  probe: '_l = [1.0]\nwhile _l[-1] > target and len(_l) < 12:\n    _l.append(_l[-1] * 0.5)\nviz = {"losses": _l, "target": target}',
  task: [
    t('Keep looping while loss is above target.', 'Terus berputar selama loss lebih besar dari target.'),
    t('Add 1 to steps on every turn.', 'Tambahkan 1 ke steps pada setiap putaran.'),
  ],
  starter: 'loss = 1.0\ntarget = 0.1\nsteps = 0\n\nwhile loss > ___:\n    loss = loss * 0.5\n    steps = steps + ___\n\nprint(steps, loss)\n',
  solution: 'loss = 1.0\ntarget = 0.1\nsteps = 0\n\nwhile loss > target:\n    loss = loss * 0.5\n    steps = steps + 1\n\nprint(steps, loss)\n',
  checks: [
    check('loss <= target', 'The loop stops at or below the target', 'Perulangan berhenti di target atau di bawahnya'),
    check('steps > 0 and abs(loss - 0.5 ** steps) < 1e-9', 'steps counts every turn', 'steps menghitung setiap putaran'),
  ],
  hints: [
    t('Compare loss with the variable target.', 'Bandingkan loss dengan variabel target.'),
    t('If the loop never ends, press Stop. Python restarts and your code stays.', 'Kalau perulangannya tidak berakhir, tekan Hentikan. Python menyala ulang dan kodemu tetap ada.'),
  ],
};

export const dictionariesLesson: Lesson = {
  id: 'dictionaries',
  title: t('Dictionaries', 'Dictionary'),
  goal: t('Look values up by name.', 'Mencari nilai lewat namanya.'),
  scene: 'table',
  data: { columns: ['key', 'value'], rows: [['name', 'digits'], ['epochs', 10], ['batch_size', 32]], marked: [] },
  brief: [
    { text: t('A dictionary stores pairs. You look up a value with its key, not with a position.', 'Dictionary menyimpan pasangan. Nilai dicari lewat kuncinya, bukan lewat posisinya.'), data: { marked: [1] } },
    { text: t('Settings of a model are often kept in a dictionary, because every number has a clear name.', 'Pengaturan model sering disimpan di dictionary, karena setiap angka punya nama yang jelas.'), data: { marked: [1, 2] } },
    { text: t('Writing to a new key adds a pair. Writing to an existing key replaces its value.', 'Mengisi kunci baru menambah pasangan. Mengisi kunci yang sudah ada mengganti nilainya.'), data: { rows: [['name', 'digits'], ['epochs', 10], ['batch_size', 32], ['learning_rate', 0.01]], marked: [3] } },
  ],
  formula: [
    { tex: tex`d : k \mapsto v`, note: t('A dictionary maps every key to one value.', 'Dictionary memetakan setiap kunci ke satu nilai.') },
    { tex: tex`d.\text{get}(k, v_0) = \begin{cases} d[k] & k \in d \\ v_0 & k \notin d \end{cases}`, note: t('get returns a fallback when the key is missing, so there is no error.', 'get mengembalikan nilai cadangan jika kuncinya tidak ada, jadi tidak terjadi error.') },
  ],
  probe: 'viz = {"columns": ["key", "value"], "rows": [[k, v] for k, v in config.items()][:8], "marked": [i for i, k in enumerate(config) if k == "learning_rate"]}',
  task: [
    t('Read the value stored under "epochs".', 'Baca nilai yang tersimpan di "epochs".'),
    t('Add the key "learning_rate" with the value 0.01.', 'Tambahkan kunci "learning_rate" dengan nilai 0.01.'),
    t('Use 0.5 as the fallback for "dropout".', 'Pakai 0.5 sebagai nilai cadangan untuk "dropout".'),
  ],
  starter: 'config = {"name": "digits", "epochs": 10, "batch_size": 32}\n\nepochs = config[___]\nconfig["learning_rate"] = ___\ndropout = config.get("dropout", ___)\n\nfor key, value in config.items():\n    print(key, value)\nprint(epochs, dropout)\n',
  solution: 'config = {"name": "digits", "epochs": 10, "batch_size": 32}\n\nepochs = config["epochs"]\nconfig["learning_rate"] = 0.01\ndropout = config.get("dropout", 0.5)\n\nfor key, value in config.items():\n    print(key, value)\nprint(epochs, dropout)\n',
  checks: [
    check('epochs == config["epochs"]', 'epochs comes from the dictionary', 'epochs diambil dari dictionary'),
    check('config.get("learning_rate") == 0.01', 'learning_rate is stored', 'learning_rate tersimpan'),
    check('dropout == 0.5 and "dropout" not in config', 'dropout uses the fallback', 'dropout memakai nilai cadangan'),
  ],
  hints: [
    t('A text key needs quotes inside the square brackets.', 'Kunci berupa teks butuh tanda kutip di dalam kurung siku.'),
    t('The second value in get is the fallback.', 'Nilai kedua di dalam get adalah nilai cadangan.'),
  ],
};
