import { check, compact, findCalls, numbers, numeric, slider, t, tex, variablesFromCode } from './helpers';
import { conditionsLesson, dictionariesLesson, listsLesson, typesLesson, whileLesson } from './lessons-python-basics';
import type { Track } from './types';

export const pythonTrack: Track = {
  id: 'python',
  title: t('Python essentials', 'Dasar Python'),
  lessons: [
    {
      id: 'variables',
      title: t('Variables', 'Variabel'),
      goal: t('Give a value a name.', 'Memberi nama pada sebuah nilai.'),
      scene: 'vars',
      data: {
        items: [
          ['name', 'str', '"Neutron"'],
          ['layers', 'int', '3'],
          ['learning_rate', 'float', '0.01'],
          ['is_trained', 'bool', 'False'],
        ],
        focus: -1,
      },
      brief: [
        {
          text: t(
            'A variable is a label attached to a value in memory. The equals sign stores the right side under the name on the left.',
            'Variabel adalah label yang ditempelkan pada nilai di memori. Tanda sama dengan menyimpan nilai di kanan ke nama di kiri.',
          ),
          data: { focus: 0 },
        },
        {
          text: t(
            'Every value has a type. Whole numbers are int, decimals are float, text is str.',
            'Setiap nilai punya tipe. Bilangan bulat adalah int, desimal adalah float, teks adalah str.',
          ),
          data: { focus: 2 },
        },
        {
          text: t(
            'A bool is only True or False. Models use it for switches, such as whether training is done.',
            'Tipe bool hanya berisi True atau False. Model memakainya sebagai saklar, misalnya apakah training sudah selesai.',
          ),
          data: { focus: 3 },
        },
      ],
      formula: [
        { tex: tex`\text{learning\_rate} \leftarrow 0.01`, note: t('Assignment reads right to left: take 0.01 and store it.', 'Penugasan dibaca dari kanan ke kiri: ambil 0.01 lalu simpan.') },
        { tex: tex`0.1 + 0.2 = 0.30000000000000004`, note: t('A float is an approximation. Compare floats with a tolerance, never with exact equality.', 'Float adalah pendekatan. Bandingkan float dengan toleransi, jangan dengan kesamaan persis.') },
      ],
      live: variablesFromCode,
      task: [
        t('Set learning_rate to the decimal 0.01.', 'Isi learning_rate dengan desimal 0.01.'),
        t('Set is_trained to False, without quotes.', 'Isi is_trained dengan False, tanpa tanda kutip.'),
      ],
      starter: 'name = "Neutron"\nlayers = 3\nlearning_rate = ___\nis_trained = ___\n\nprint(name, layers, learning_rate, is_trained)\nprint(type(learning_rate))\n',
      solution: 'name = "Neutron"\nlayers = 3\nlearning_rate = 0.01\nis_trained = False\n\nprint(name, layers, learning_rate, is_trained)\nprint(type(learning_rate))\n',
      checks: [
        check('isinstance(learning_rate, float) and learning_rate == 0.01', 'learning_rate is the float 0.01', 'learning_rate adalah float 0.01'),
        check('is_trained is False', 'is_trained is the bool False', 'is_trained adalah bool False'),
      ],
      hints: [
        t('Python uses a dot for decimals: 0.01, not 0,01.', 'Python memakai titik untuk desimal: 0.01, bukan 0,01.'),
        t('False starts with a capital letter. With quotes it would become text.', 'False diawali huruf besar. Kalau diberi tanda kutip, ia berubah menjadi teks.'),
      ],
    },
    typesLesson,
    conditionsLesson,
    listsLesson,
    {
      id: 'loops',
      title: t('For loops', 'Perulangan for'),
      goal: t('Walk through data and keep only what matters.', 'Menelusuri data dan mengambil yang penting saja.'),
      scene: 'loop',
      data: { values: [55, 90, 72, 40, 88, 95], threshold: 70 },
      brief: [
        { text: t('A for loop visits each value one by one. The indented block runs once per value.', 'Perulangan for mengunjungi nilai satu per satu. Blok yang menjorok dijalankan sekali untuk tiap nilai.'), data: { threshold: 0 } },
        { text: t('Put an if inside the loop to keep only some values. Here a score passes when it is at least 70.', 'Taruh if di dalam perulangan untuk mengambil sebagian nilai saja. Di sini skor lulus jika minimal 70.'), data: { threshold: 70 } },
        { text: t('range(5) gives the numbers 0 to 4. Use it when you need to repeat something a fixed number of times.', 'range(5) menghasilkan angka 0 sampai 4. Pakai ini untuk mengulang sesuatu dengan jumlah yang pasti.'), data: { values: [0, 1, 2, 3, 4], threshold: 0 } },
      ],
      formula: [
        { tex: tex`S = \{\, x_i \mid x_i \ge \tau \,\}`, note: t('Keep every value that is at least the threshold.', 'Ambil setiap nilai yang paling kecil sama dengan ambang batas.') },
        { tex: tex`\bar{x} = \frac{1}{|S|} \sum_{x \in S} x`, note: t('The mean is the sum of the kept values divided by how many there are.', 'Rata-rata adalah jumlah nilai yang diambil dibagi banyaknya.') },
      ],
      sliders: [slider('threshold', t('Threshold', 'Ambang batas'), 0, 100, 5, 70)],
      live: (analysis) => compact({ values: numbers(analysis.values?.scores), threshold: numeric(analysis.values?.threshold) }),
      probe: 'viz = {"values": scores, "threshold": threshold}',
      task: [
        t('Complete the condition so only scores of at least threshold are kept.', 'Lengkapi kondisi agar hanya skor yang minimal sama dengan threshold yang disimpan.'),
        t('Add the score to the passed list with append.', 'Masukkan skor ke list passed dengan append.'),
      ],
      starter: 'scores = [55, 90, 72, 40, 88, 95]\nthreshold = 70\npassed = []\n\nfor score in scores:\n    if score >= ___:\n        passed.append(___)\n\naverage = sum(passed) / len(passed)\nprint(passed)\nprint(average)\n',
      solution: 'scores = [55, 90, 72, 40, 88, 95]\nthreshold = 70\npassed = []\n\nfor score in scores:\n    if score >= threshold:\n        passed.append(score)\n\naverage = sum(passed) / len(passed)\nprint(passed)\nprint(average)\n',
      checks: [
        check('passed == [s for s in scores if s >= threshold]', 'passed holds only the passing scores', 'passed hanya berisi skor yang lulus'),
        check('abs(average - sum(passed) / len(passed)) < 1e-9', 'average is the mean of passed', 'average adalah rata-rata dari passed'),
      ],
      hints: [
        t('Compare score with the variable threshold, not with a typed number.', 'Bandingkan score dengan variabel threshold, bukan dengan angka yang diketik.'),
        t('Inside the loop, the current value is called score.', 'Di dalam perulangan, nilai yang sedang diproses bernama score.'),
      ],
    },
    whileLesson,
    dictionariesLesson,
    {
      id: 'functions',
      title: t('Functions', 'Fungsi'),
      goal: t('Build a reusable step: input, process, output.', 'Membuat langkah yang bisa dipakai ulang: masukan, proses, keluaran.'),
      scene: 'machine',
      data: { name: 'normalize', inputs: ['x = 75', 'low = 50', 'high = 100'], output: '0.5' },
      brief: [
        { text: t('A function is a machine. Values go in as parameters and one result comes out through return.', 'Fungsi itu seperti mesin. Nilai masuk sebagai parameter dan satu hasil keluar lewat return.') },
        { text: t('Models are functions too. They take features in and give a prediction out.', 'Model juga sebuah fungsi. Ia menerima fitur dan mengeluarkan prediksi.'), data: { name: 'model', inputs: ['x'], output: 'y' } },
        { text: t('Here you build min-max scaling, which moves any range of numbers into 0 to 1.', 'Di sini kamu membuat min-max scaling, yang memindahkan rentang angka apa pun ke 0 sampai 1.'), tex: tex`x' = \frac{x - x_{min}}{x_{max} - x_{min}}` },
      ],
      formula: [
        { tex: tex`x - x_{min}`, note: t('Shift first, so the smallest value lands on 0.', 'Geser dulu, sehingga nilai terkecil jatuh di 0.') },
        { tex: tex`x_{max} - x_{min}`, note: t('This is the width of the range.', 'Ini adalah lebar rentangnya.') },
        { tex: tex`x' = \frac{x - x_{min}}{x_{max} - x_{min}} \in [0, 1]`, note: t('Divide by the width, so the largest value lands on 1.', 'Bagi dengan lebar rentang, sehingga nilai terbesar jatuh di 1.') },
        { tex: ({ x }) => tex`x' = \frac{${x} - 50}{100 - 50} = ${((x - 50) / 50).toFixed(2)}`, note: t('Move the slider and watch the result change.', 'Geser slider dan lihat hasilnya berubah.') },
      ],
      sliders: [slider('x', t('x', 'x'), 50, 100, 1, 75)],
      fromSliders: ({ x }) => ({ inputs: [`x = ${x}`, 'low = 50', 'high = 100'], output: ((x - 50) / 50).toFixed(2) }),
      live: (analysis) => {
        const args = findCalls(analysis, 'normalize')[0]?.args;
        return args?.length === 3 ? { inputs: args.map((value, index) => `${['x', 'low', 'high'][index]} = ${value ?? '?'}`), output: '?' } : {};
      },
      probe: 'viz = {"inputs": ["x = 75", "low = 50", "high = 100"], "output": str(round(float(normalize(75, 50, 100)), 3))}',
      task: [t('Return the min-max scaled value of x using the formula.', 'Kembalikan nilai x yang sudah diskalakan dengan rumus min-max.')],
      starter: 'def normalize(x, low, high):\n    return ___\n\n\nprint(normalize(75, 50, 100))\nprint(normalize(50, 50, 100))\nprint(normalize(100, 50, 100))\n',
      solution: 'def normalize(x, low, high):\n    return (x - low) / (high - low)\n\n\nprint(normalize(75, 50, 100))\nprint(normalize(50, 50, 100))\nprint(normalize(100, 50, 100))\n',
      checks: [
        check('normalize(50, 50, 100) == 0 and normalize(100, 50, 100) == 1', 'The lowest value gives 0 and the highest gives 1', 'Nilai terendah menghasilkan 0 dan tertinggi menghasilkan 1'),
        check('abs(normalize(3, 1, 9) - 0.25) < 1e-9', 'It also works for other ranges', 'Tetap benar untuk rentang lain'),
      ],
      hints: [
        t('Wrap both the top and the bottom in parentheses, because division runs before subtraction.', 'Beri tanda kurung pada pembilang dan penyebut, karena pembagian dikerjakan sebelum pengurangan.'),
        t('The top is x minus low. The bottom is high minus low.', 'Pembilangnya x dikurangi low. Penyebutnya high dikurangi low.'),
      ],
    },
  ],
  challenge: {
    id: 'challenge-python',
    title: t('Count the words', 'Hitung kata'),
    goal: t('Write a word counter from scratch.', 'Menulis penghitung kata dari nol.'),
    scene: 'bars',
    data: { labels: ['the', 'cat', 'saw', 'dog'], values: [2, 1, 1, 1] },
    brief: [
      { text: t('Counting words is the first step of many text models. A dictionary fits well: the word is the key, the count is the value.', 'Menghitung kata adalah langkah pertama banyak model teks. Dictionary cocok dipakai: kata menjadi kunci, jumlahnya menjadi nilai.') },
    ],
    formula: [{ tex: tex`c(w) = \sum_{i=1}^{n} \mathbb{1}[w_i = w]`, note: t('Add 1 every time the word appears.', 'Tambahkan 1 setiap kali kata itu muncul.') }],
    probe: '_c = count_words("the cat saw the dog")\nviz = {"labels": list(_c)[:8], "values": list(_c.values())[:8]}',
    task: [
      t('Write count_words(text) that returns a dictionary of word counts.', 'Tulis count_words(text) yang mengembalikan dictionary berisi jumlah tiap kata.'),
      t('Upper and lower case must count as the same word.', 'Huruf besar dan kecil harus dihitung sebagai kata yang sama.'),
    ],
    starter: 'def count_words(text):\n    counts = {}\n    return counts\n\n\nprint(count_words("The cat saw the dog"))\n',
    solution: 'def count_words(text):\n    counts = {}\n    for word in text.lower().split():\n        counts[word] = counts.get(word, 0) + 1\n    return counts\n\n\nprint(count_words("The cat saw the dog"))\n',
    checks: [
      check('count_words("a b a") == {"a": 2, "b": 1}', 'Repeated words are counted', 'Kata yang berulang terhitung'),
      check('count_words("AI ai Ai") == {"ai": 3}', 'Letter case is ignored', 'Besar kecil huruf diabaikan'),
      check('count_words("") == {}', 'Empty text gives an empty dictionary', 'Teks kosong menghasilkan dictionary kosong'),
    ],
    hints: [
      t('text.lower().split() gives a list of lowercase words.', 'text.lower().split() menghasilkan list kata berhuruf kecil.'),
      t('counts.get(word, 0) returns 0 when the word has not been seen yet.', 'counts.get(word, 0) mengembalikan 0 jika katanya belum pernah muncul.'),
    ],
  },
};
