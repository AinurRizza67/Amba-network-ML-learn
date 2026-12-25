import { quiz, t } from '../helpers';
import type { Quiz } from '../types';

export const pythonQuizzes: Readonly<Record<string, readonly Quiz[]>> = {
  variables: [
    quiz(
      t('What is the type of "3"?', 'Apa tipe dari "3"?'),
      [t('int', 'int'), t('str', 'str'), t('float', 'float')],
      1,
      t('The quotes make it text. Use int("3") to turn it into a number.', 'Tanda kutip membuatnya menjadi teks. Pakai int("3") untuk mengubahnya menjadi angka.'),
    ),
    quiz(
      t('What is type(3.0)?', 'Apa hasil type(3.0)?'),
      [
        t('int', 'int'),
        t('str', 'str'),
        t('float', 'float'),
      ],
      2,
      t('The decimal point makes it a float, even when the value is whole.', 'Titik desimal menjadikannya float, walaupun nilainya bulat.'),
    ),
    quiz(
      t('What does "2" + "3" give?', 'Apa hasil "2" + "3"?'),
      [
        t('"23"', '"23"'),
        t('5', '5'),
        t('An error', 'Error'),
      ],
      0,
      t('Quotes make both of them text, and + joins text.', 'Tanda kutip menjadikan keduanya teks, dan + menyambung teks.'),
    ),
    quiz(
      t('After a = 5 and b = a, you set a = 9. What is b?', 'Setelah a = 5 dan b = a, kamu mengisi a = 9. Berapa b?'),
      [
        t('9', '9'),
        t('5', '5'),
        t('Nothing', 'Kosong'),
      ],
      1,
      t('The new assignment moves only the name a. The name b still points to 5.', 'Pengisian baru hanya memindahkan nama a. Nama b tetap menunjuk ke 5.'),
    ),
  ],
  loops: [
    quiz(
      t('What does scores[0] return?', 'Apa hasil dari scores[0]?'),
      [t('The first value', 'Nilai pertama'), t('The second value', 'Nilai kedua'), t('An error', 'Error')],
      0,
      t('Counting starts at zero, so index 0 is the first value.', 'Hitungan dimulai dari nol, jadi indeks 0 adalah nilai pertama.'),
    ),
    quiz(
      t('Which numbers does range(3) produce?', 'Angka apa saja yang dihasilkan range(3)?'),
      [
        t('1, 2, 3', '1, 2, 3'),
        t('0, 1, 2, 3', '0, 1, 2, 3'),
        t('0, 1, 2', '0, 1, 2'),
      ],
      2,
      t('Counting starts at 0 and stops before 3.', 'Hitungan mulai dari 0 dan berhenti sebelum 3.'),
    ),
    quiz(
      t('items = [4, 7, 9]. What is items[-1]?', 'items = [4, 7, 9]. Apa isi items[-1]?'),
      [
        t('9', '9'),
        t('4', '4'),
        t('An error', 'Error'),
      ],
      0,
      t('Negative positions count from the end.', 'Posisi negatif dihitung dari belakang.'),
    ),
    quiz(
      t('How many items does [x for x in [1, 2, 3, 4] if x > 2] keep?', 'Berapa item yang tersisa dari [x for x in [1, 2, 3, 4] if x > 2]?'),
      [
        t('3', '3'),
        t('2', '2'),
        t('4', '4'),
      ],
      1,
      t('Only 3 and 4 pass the condition.', 'Hanya 3 dan 4 yang lolos syarat.'),
    ),
  ],
  functions: [
    quiz(
      t('What does a function without return give back?', 'Apa yang dikembalikan fungsi tanpa return?'),
      [t('0', '0'), t('None', 'None'), t('The last variable', 'Variabel terakhir')],
      1,
      t('Printing shows a value on screen but does not hand it back. Without return the result is None.', 'Mencetak hanya menampilkan nilai di layar, tidak mengembalikannya. Tanpa return hasilnya None.'),
    ),
    quiz(
      t('def double(n): return n * 2. What is double(double(3))?', 'def double(n): return n * 2. Berapa double(double(3))?'),
      [t('6', '6'), t('12', '12'), t('9', '9')],
      1,
      t('The inner call gives 6, and the outer call doubles it.', 'Pemanggilan dalam menghasilkan 6, lalu pemanggilan luar menggandakannya.'),
    ),
    quiz(
      t('def f(x, k=2) is called as f(5). What is k?', 'def f(x, k=2) dipanggil sebagai f(5). Berapa k?'),
      [
        t('5', '5'),
        t('An error', 'Error'),
        t('2', '2'),
      ],
      2,
      t('The default value is used when the caller leaves it out.', 'Nilai bawaan dipakai jika pemanggil tidak mengisinya.'),
    ),
    quiz(
      t('Normalize 30 between 10 and 50. What do you get?', 'Normalisasi 30 di antara 10 dan 50. Berapa hasilnya?'),
      [
        t('0.5', '0.5'),
        t('0.6', '0.6'),
        t('0.3', '0.3'),
      ],
      0,
      t('(30 - 10) / (50 - 10) is 20 / 40.', '(30 - 10) / (50 - 10) sama dengan 20 / 40.'),
    ),
  ],
  types: [
    quiz(
      t('What does int(3.9) return?', 'Apa hasil int(3.9)?'),
      [t('4', '4'), t('3', '3'), t('An error', 'Error')],
      1,
      t('int() cuts off the decimals and does not round.', 'int() membuang angka di belakang koma, bukan membulatkan.'),
    ),
    quiz(
      t('Which value is a bool?', 'Nilai mana yang bertipe bool?'),
      [t('"True"', '"True"'), t('1.0', '1.0'), t('True', 'True')],
      2,
      t('With quotes it would be text. True without quotes is a bool.', 'Dengan tanda kutip ia menjadi teks. True tanpa tanda kutip adalah bool.'),
    ),
    quiz(
      t('What happens with "28" + 1?', 'Apa yang terjadi pada "28" + 1?'),
      [t('A TypeError', 'Terjadi TypeError'), t('29', '29'), t('"281"', '"281"')],
      0,
      t('Python does not guess. Convert the text with int() first.', 'Python tidak menebak. Ubah dulu teksnya dengan int().'),
    ),
    quiz(
      t('Which type stores pairs of keys and values?', 'Tipe mana yang menyimpan pasangan kunci dan nilai?'),
      [t('list', 'list'), t('dict', 'dict'), t('float', 'float')],
      1,
      t('A dict uses curly brackets, such as {"age": 28}.', 'Dict memakai kurung kurawal, misalnya {"age": 28}.'),
    ),
  ],
  conditions: [
    quiz(
      t('When does an elif get checked?', 'Kapan elif diperiksa?'),
      [t('Always', 'Selalu'), t('When the conditions above it were False', 'Saat kondisi di atasnya False'), t('Only after else', 'Hanya setelah else')],
      1,
      t('Python goes from top to bottom and stops at the first True condition.', 'Python membaca dari atas ke bawah dan berhenti di kondisi True pertama.'),
    ),
    quiz(
      t('Which line compares x with 5?', 'Baris mana yang membandingkan x dengan 5?'),
      [t('x == 5', 'x == 5'), t('x = 5', 'x = 5'), t('x := 5', 'x := 5')],
      0,
      t('Two equals signs compare. One equals sign stores.', 'Dua tanda sama dengan membandingkan. Satu tanda menyimpan.'),
    ),
    quiz(
      t('x = 7. What is 5 < x < 10?', 'x = 7. Apa hasil 5 < x < 10?'),
      [t('An error', 'Error'), t('True', 'True'), t('False', 'False')],
      1,
      t('Python can chain comparisons. 7 lies between 5 and 10.', 'Python bisa merangkai perbandingan. 7 berada di antara 5 dan 10.'),
    ),
    quiz(
      t('How many branches of one if, elif, else block can run?', 'Berapa cabang yang bisa berjalan dalam satu blok if, elif, else?'),
      [t('All of them', 'Semuanya'), t('Two', 'Dua'), t('One', 'Satu')],
      2,
      t('After one branch runs, the rest is skipped.', 'Setelah satu cabang berjalan, sisanya dilewati.'),
    ),
  ],
  lists: [
    quiz(
      t('values = [4, 7, 9]. What is values[1]?', 'values = [4, 7, 9]. Apa isi values[1]?'),
      [t('4', '4'), t('7', '7'), t('9', '9')],
      1,
      t('Index 0 is 4, so index 1 is 7.', 'Indeks 0 berisi 4, jadi indeks 1 berisi 7.'),
    ),
    quiz(
      t('How many values are in values[1:4]?', 'Berapa nilai yang ada di values[1:4]?'),
      [t('3', '3'), t('4', '4'), t('5', '5')],
      0,
      t('It holds indexes 1, 2, and 3. Index 4 is left out.', 'Isinya indeks 1, 2, dan 3. Indeks 4 tidak ikut.'),
    ),
    quiz(
      t('What does append do?', 'Apa fungsi append?'),
      [t('Sorts the list', 'Mengurutkan list'), t('Removes a value', 'Menghapus satu nilai'), t('Adds one value at the end', 'Menambah satu nilai di akhir')],
      2,
      t('append changes the list itself and returns None.', 'append mengubah list itu sendiri dan mengembalikan None.'),
    ),
    quiz(
      t('A list has 5 values. What does index 5 give?', 'Sebuah list berisi 5 nilai. Apa hasil indeks 5?'),
      [t('The last value', 'Nilai terakhir'), t('An IndexError', 'IndexError'), t('0', '0')],
      1,
      t('The last index is 4, because counting starts at 0.', 'Indeks terakhir adalah 4, karena hitungan dimulai dari 0.'),
    ),
  ],
  while: [
    quiz(
      t('When is the condition of a while loop checked?', 'Kapan kondisi while diperiksa?'),
      [t('Before every turn', 'Sebelum setiap putaran'), t('Only once', 'Hanya sekali'), t('After the loop ends', 'Setelah perulangan berakhir')],
      0,
      t('As soon as the check gives False, the loop stops.', 'Begitu hasilnya False, perulangan berhenti.'),
    ),
    quiz(
      t('n = 3. The loop while n > 0 lowers n by 1. How many turns?', 'n = 3. Perulangan while n > 0 mengurangi n sebanyak 1. Berapa putaran?'),
      [t('2', '2'), t('4', '4'), t('3', '3')],
      2,
      t('It runs for n = 3, 2, and 1.', 'Ia berjalan untuk n = 3, 2, dan 1.'),
    ),
    quiz(
      t('Why can a while loop never end?', 'Kenapa while bisa tidak pernah berakhir?'),
      [t('The condition never becomes False', 'Kondisinya tidak pernah menjadi False'), t('The list is too long', 'List-nya terlalu panjang'), t('It has no else', 'Tidak ada else')],
      0,
      t('Something inside the block has to change the condition.', 'Sesuatu di dalam blok harus mengubah kondisinya.'),
    ),
    quiz(
      t('What does break do?', 'Apa fungsi break?'),
      [t('Skips one turn', 'Melewati satu putaran'), t('Leaves the loop right away', 'Langsung keluar dari perulangan'), t('Restarts the loop', 'Mengulang dari awal')],
      1,
      t('continue skips one turn, while break leaves the loop.', 'continue melewati satu putaran, sedangkan break keluar dari perulangan.'),
    ),
  ],
  dictionaries: [
    quiz(
      t('d = {"a": 1}. What does d["b"] do?', 'd = {"a": 1}. Apa hasil d["b"]?'),
      [t('Returns None', 'Mengembalikan None'), t('Raises a KeyError', 'Memunculkan KeyError'), t('Returns 0', 'Mengembalikan 0')],
      1,
      t('Use d.get("b") when a key may be missing.', 'Pakai d.get("b") jika kuncinya mungkin tidak ada.'),
    ),
    quiz(
      t('d = {"a": 1}. What does d.get("b", 7) return?', 'd = {"a": 1}. Apa hasil d.get("b", 7)?'),
      [t('7', '7'), t('1', '1'), t('An error', 'Error')],
      0,
      t('The key is missing, so you get the fallback.', 'Kuncinya tidak ada, jadi yang keluar adalah nilai cadangan.'),
    ),
    quiz(
      t('What happens when you write to a key that already exists?', 'Apa yang terjadi saat kamu mengisi kunci yang sudah ada?'),
      [t('A second copy is added', 'Salinan kedua ditambahkan'), t('An error appears', 'Muncul error'), t('The old value is replaced', 'Nilai lamanya diganti')],
      2,
      t('Every key appears only once.', 'Setiap kunci hanya muncul sekali.'),
    ),
    quiz(
      t('Which call gives keys and values together?', 'Pemanggilan mana yang memberi kunci dan nilai sekaligus?'),
      [t('d.keys()', 'd.keys()'), t('d.items()', 'd.items()'), t('d.values()', 'd.values()')],
      1,
      t('Write for key, value in d.items() to walk through both.', 'Tulis for key, value in d.items() untuk menelusuri keduanya.'),
    ),
  ],
};
