import { check, slider, t, tex } from './helpers';
import type { Track } from './types';

const tokens = ['the', 'robot', 'lifted', 'its', 'arm'];
const attention = [
  [0.6, 0.2, 0.1, 0.05, 0.05],
  [0.1, 0.55, 0.2, 0.05, 0.1],
  [0.05, 0.4, 0.3, 0.05, 0.2],
  [0.05, 0.65, 0.05, 0.15, 0.1],
  [0.05, 0.2, 0.25, 0.3, 0.2],
];

export const languageTrack: Track = {
  id: 'language',
  title: t('Transformers and Hugging Face', 'Transformer dan Hugging Face'),
  lessons: [
    {
      id: 'tokens',
      title: t('Tokens', 'Token'),
      goal: t('See the pieces a language model really reads.', 'Melihat potongan yang benar-benar dibaca model bahasa.'),
      scene: 'tokens',
      data: { tokens: ['trans', '##formers', 'read', 'token', '##s'], ids: [9099, 24688, 3191, 19204, 2015] },
      brief: [
        { text: t('A model cannot read letters. Text is cut into tokens, and each token has a number.', 'Model tidak bisa membaca huruf. Teks dipotong menjadi token, dan tiap token punya nomor.') },
        { text: t('Rare words break into known pieces. The mark ## means the piece continues the previous one.', 'Kata yang jarang dipecah menjadi potongan yang dikenal. Tanda ## berarti potongan itu menyambung yang sebelumnya.') },
        { text: t('Each number selects one row of an embedding table, and that row is a vector the network can compute with.', 'Setiap nomor memilih satu baris di tabel embedding, dan baris itu adalah vektor yang bisa dihitung oleh jaringan.'), tex: tex`\vec{e}_t = E[\text{id}_t] \in \mathbb{R}^{d}` },
      ],
      formula: [
        { tex: tex`\text{text} \rightarrow (t_1, \dots, t_n) \rightarrow (\text{id}_1, \dots, \text{id}_n)`, note: t('Split the text, then look up the numbers.', 'Potong teksnya, lalu cari nomornya.') },
        { tex: tex`E \in \mathbb{R}^{30522 \times 384}`, note: t('MiniLM keeps 30522 tokens with 384 numbers each. That is over half of its size.', 'MiniLM menyimpan 30522 token dengan 384 angka per token. Itu lebih dari separuh ukurannya.') },
      ],
      probe: 'viz = {"tokens": tokens, "ids": ids}',
      task: [
        t('Split the sentence into tokens.', 'Potong kalimat menjadi token.'),
        t('Convert the tokens to their numbers.', 'Ubah token menjadi nomornya.'),
      ],
      starter: 'from transformers import AutoTokenizer\n\ntokenizer = AutoTokenizer.from_pretrained("bert-base-uncased")\ntext = "Transformers read tokens"\n\ntokens = tokenizer.tokenize(___)\nids = tokenizer.convert_tokens_to_ids(___)\n\nprint(tokens)\nprint(ids)\nprint(tokenizer(text)["input_ids"])\n',
      solution: 'from transformers import AutoTokenizer\n\ntokenizer = AutoTokenizer.from_pretrained("bert-base-uncased")\ntext = "Transformers read tokens"\n\ntokens = tokenizer.tokenize(text)\nids = tokenizer.convert_tokens_to_ids(tokens)\n\nprint(tokens)\nprint(ids)\nprint(tokenizer(text)["input_ids"])\n',
      checks: [
        check('tokens == tokenizer.tokenize(text) and len(tokens) > 0', 'The text is split into tokens', 'Teks terpotong menjadi token'),
        check('ids == tokenizer(text)["input_ids"][1:-1]', 'The numbers match the tokenizer', 'Nomornya cocok dengan tokenizer'),
      ],
      hints: [
        t('tokenize receives the text.', 'tokenize menerima teks.'),
        t('The full call adds 101 and 102 around the sentence. They are the [CLS] and [SEP] markers.', 'Panggilan lengkap menambahkan 101 dan 102 di kedua ujung kalimat. Itu adalah penanda [CLS] dan [SEP].'),
      ],
    },
    {
      id: 'attention',
      title: t('Self-attention', 'Self-attention'),
      goal: t('Build the formula at the heart of every transformer.', 'Membuat rumus yang menjadi inti setiap transformer.'),
      scene: 'attention',
      data: { tokens, weights: attention, row: 3 },
      brief: [
        { text: t('What does "its" refer to? To answer, that word must look at the other words.', 'Kata "its" merujuk ke apa? Untuk menjawabnya, kata itu harus melihat kata-kata lain.'), data: { row: 3 } },
        { text: t('Each token makes a query (what I seek), a key (what I offer), and a value (what I share).', 'Setiap token membuat query (yang kucari), key (yang kutawarkan), dan value (yang kubagikan).'), tex: tex`Q = XW_Q,\; K = XW_K,\; V = XW_V` },
        { text: t('A dot product compares every query with every key, softmax turns that into weights, and the values are mixed.', 'Dot product membandingkan setiap query dengan setiap key, softmax mengubahnya menjadi bobot, lalu value dicampur.'), tex: tex`\operatorname{softmax}\!\left(\frac{QK^\top}{\sqrt{d_k}}\right)V`, data: { row: 2 } },
      ],
      formula: [
        { tex: tex`S = QK^\top`, note: t('Dot products again: how well each query matches each key.', 'Dot product lagi: seberapa cocok tiap query dengan tiap key.') },
        { tex: tex`S' = \frac{S}{\sqrt{d_k}}`, note: t('Long vectors give large scores. Dividing keeps softmax from freezing on one word.', 'Vektor panjang menghasilkan skor besar. Pembagian ini menjaga softmax agar tidak terpaku pada satu kata.') },
        { tex: tex`A = \operatorname{softmax}(S')`, note: t('Each row now sums to 1.', 'Setiap baris kini berjumlah 1.') },
        { tex: tex`\text{output} = AV`, note: t('Every token becomes a weighted mix of all values.', 'Setiap token menjadi campuran berbobot dari semua value.') },
      ],
      sliders: [slider('row', t('Focused token', 'Token yang disorot'), 0, 4, 1, 3)],
      probe: 'viz = {"tokens": ["t" + str(i + 1) for i in range(len(weights))], "weights": weights, "row": 0}',
      task: [
        t('Compute the scaled scores from Q and K.', 'Hitung skor berskala dari Q dan K.'),
        t('Turn them into weights, then mix V.', 'Ubah menjadi bobot, lalu campur V.'),
      ],
      starter: 'import math\nimport torch\n\ntorch.manual_seed(1)\nQ = torch.randn(4, 8)\nK = torch.randn(4, 8)\nV = torch.randn(4, 8)\n\nscores = Q @ ___ / math.sqrt(___)\nweights = torch.softmax(scores, dim=___)\noutput = ___ @ V\n\nprint(weights)\nprint(weights.sum(dim=1))\nprint(output.shape)\n',
      solution: 'import math\nimport torch\n\ntorch.manual_seed(1)\nQ = torch.randn(4, 8)\nK = torch.randn(4, 8)\nV = torch.randn(4, 8)\n\nscores = Q @ K.T / math.sqrt(8)\nweights = torch.softmax(scores, dim=-1)\noutput = weights @ V\n\nprint(weights)\nprint(weights.sum(dim=1))\nprint(output.shape)\n',
      checks: [
        check('torch.allclose(scores, Q @ K.T / math.sqrt(8), atol=1e-5)', 'Scores are scaled by the root of 8', 'Skor diskalakan dengan akar 8'),
        check('torch.allclose(weights.sum(dim=1), torch.ones(4), atol=1e-5)', 'Every row sums to 1', 'Setiap baris berjumlah 1'),
        check('torch.allclose(output, torch.softmax(Q @ K.T / math.sqrt(8), dim=-1) @ V, atol=1e-4)', 'The output mixes the values', 'Keluaran mencampur value'),
      ],
      hints: [
        t('(4, 8) times (8, 4) works, so K must be transposed with K.T.', '(4, 8) dikali (8, 4) bisa dilakukan, jadi K harus ditranspos dengan K.T.'),
        t('Softmax runs along the last dimension, -1.', 'Softmax berjalan di sepanjang dimensi terakhir, -1.'),
      ],
    },
    {
      id: 'pipeline',
      title: t('Run a Hugging Face model', 'Menjalankan model Hugging Face'),
      goal: t('Load pretrained weights and get predictions.', 'Memuat bobot pretrained dan mendapat prediksi.'),
      scene: 'bars',
      data: { labels: [t('positive', 'positif'), t('negative', 'negatif')], values: [97, 3], unit: '%' },
      brief: [
        { text: t('Training a language model costs a fortune. Hugging Face shares models that others have already trained.', 'Melatih model bahasa sangat mahal. Hugging Face membagikan model yang sudah dilatih orang lain.') },
        { text: t('A pipeline joins three steps: tokenizer, model, and a readable answer.', 'Pipeline menggabungkan tiga langkah: tokenizer, model, dan jawaban yang mudah dibaca.'), tex: tex`\text{text} \rightarrow \text{ids} \rightarrow \text{logits} \rightarrow \text{label}` },
        { text: t('Here you run a real tiny BERT with 4.4 million weights, trained on English movie reviews. It runs inside your browser.', 'Di sini kamu menjalankan BERT mini sungguhan dengan 4.4 juta bobot, dilatih dengan ulasan film berbahasa Inggris. Ia berjalan di dalam browsermu.') },
      ],
      formula: [
        { tex: tex`\vec{h} = \operatorname{BERT}(\text{ids})_{[CLS]}`, note: t('The first marker collects a summary of the sentence.', 'Penanda pertama mengumpulkan ringkasan kalimat.') },
        { tex: tex`p = \operatorname{softmax}(W\vec{h} + \vec{b})`, note: t('One linear layer turns the summary into two probabilities.', 'Satu layer linear mengubah ringkasan menjadi dua probabilitas.') },
      ],
      probe: 'viz = {"labels": [{"en": "review " + str(i + 1), "id": "ulasan " + str(i + 1)} for i in range(len(results))], "values": [round((r["score"] if r["label"] == "positive" else 1 - r["score"]) * 100, 1) for r in results], "title": {"en": "chance of a positive review", "id": "peluang ulasan positif"}}',
      task: [
        t('Create a pipeline for text classification.', 'Buat pipeline untuk klasifikasi teks.'),
        t('Count how many reviews are positive.', 'Hitung berapa ulasan yang positif.'),
      ],
      starter: 'from transformers import pipeline\n\nclassifier = pipeline(\n    "___", model="philschmid/tiny-bert-sst2-distilled"\n)\nreviews = [\n    "A beautiful film with a brilliant cast.",\n    "Boring, slow, and far too long.",\n    "I would happily watch it again.",\n]\n\nresults = classifier(___)\npositive = sum(result["label"] == ___ for result in results)\n\nfor review, result in zip(reviews, results):\n    print(result["label"], round(result["score"], 3), review)\nprint(positive)\n',
      solution: 'from transformers import pipeline\n\nclassifier = pipeline(\n    "text-classification", model="philschmid/tiny-bert-sst2-distilled"\n)\nreviews = [\n    "A beautiful film with a brilliant cast.",\n    "Boring, slow, and far too long.",\n    "I would happily watch it again.",\n]\n\nresults = classifier(reviews)\npositive = sum(result["label"] == "positive" for result in results)\n\nfor review, result in zip(reviews, results):\n    print(result["label"], round(result["score"], 3), review)\nprint(positive)\n',
      checks: [
        check('len(results) == len(reviews)', 'Every review has a result', 'Setiap ulasan punya hasil'),
        check('positive == sum(r["label"] == "positive" for r in results) and positive == 2', 'Two reviews are positive', 'Dua ulasan positif'),
      ],
      hints: [
        t('The task name is text-classification.', 'Nama tugasnya adalah text-classification.'),
        t('The labels are plain text: "positive" and "negative".', 'Labelnya berupa teks biasa: "positive" dan "negative".'),
      ],
    },
  ],
  challenge: {
    id: 'challenge-language',
    title: t('Causal attention', 'Causal attention'),
    goal: t('Stop a model from peeking at the future.', 'Mencegah model mengintip masa depan.'),
    scene: 'attention',
    data: { tokens, weights: tokens.map((_, i) => tokens.map((__, j) => (j <= i ? 1 / (i + 1) : 0))), row: 2 },
    brief: [{ text: t('GPT predicts the next word, so a token may only look at itself and at earlier tokens. The upper triangle must become zero.', 'GPT menebak kata berikutnya, jadi sebuah token hanya boleh melihat dirinya dan token sebelumnya. Segitiga atas harus menjadi nol.') }],
    formula: [{ tex: tex`A_{ij} = 0 \text{ for } j > i, \quad \sum_j A_{ij} = 1`, note: t('Set the forbidden scores to a very negative number before softmax.', 'Ubah skor yang terlarang menjadi angka sangat negatif sebelum softmax.') }],
    probe: 'viz = {"tokens": ["t" + str(i + 1) for i in range(5)], "weights": causal_attention(Q, K), "row": 2}',
    task: [
      t('Write causal_attention(Q, K) that returns the masked weights.', 'Tulis causal_attention(Q, K) yang mengembalikan bobot yang sudah dimask.'),
      t('Every row must still sum to 1.', 'Setiap baris tetap harus berjumlah 1.'),
    ],
    starter: 'import math\nimport torch\n\ntorch.manual_seed(2)\nQ = torch.randn(5, 8)\nK = torch.randn(5, 8)\n\n\ndef causal_attention(Q, K):\n    scores = Q @ K.T / math.sqrt(K.shape[1])\n    return torch.softmax(scores, dim=-1)\n\n\nprint(causal_attention(Q, K))\n',
    solution: 'import math\nimport torch\n\ntorch.manual_seed(2)\nQ = torch.randn(5, 8)\nK = torch.randn(5, 8)\n\n\ndef causal_attention(Q, K):\n    scores = Q @ K.T / math.sqrt(K.shape[1])\n    for i in range(len(scores)):\n        scores[i, i + 1:] = -1e9\n    return torch.softmax(scores, dim=-1)\n\n\nprint(causal_attention(Q, K))\n',
    checks: [
      check('all(float(causal_attention(Q, K)[i, j]) < 1e-6 for i in range(5) for j in range(i + 1, 5))', 'No token sees the future', 'Tidak ada token yang melihat masa depan'),
      check('torch.allclose(causal_attention(Q, K).sum(dim=1), torch.ones(5), atol=1e-5)', 'Every row sums to 1', 'Setiap baris berjumlah 1'),
      check('causal_attention(Q[:3], K[:3]).shape == (3, 3)', 'It works for other lengths', 'Berlaku untuk panjang lain'),
    ],
    hints: [
      t('For row i the forbidden part is scores[i, i + 1:].', 'Untuk baris i, bagian yang terlarang adalah scores[i, i + 1:].'),
      t('Use -1e9, because e to that power is practically 0.', 'Pakai -1e9, karena e pangkat angka itu praktis 0.'),
    ],
  },
};
