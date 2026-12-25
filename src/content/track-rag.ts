import { check, slider, t, tex } from './helpers';
import type { Track } from './types';

const facts = [
  'The solar array charges the battery during the day.',
  'The rover arm can lift up to five kilograms.',
  'Mission control is open from Monday to Friday.',
  'The camera records video in infrared at night.',
];
const documents = facts.map((text, index) => ({ text, score: [0.21, 0.74, 0.12, 0.18][index] }));
const library = `documents = [\n${facts.map((text) => `    "${text}",`).join('\n')}\n]\n`;
const encoder = 'from sentence_transformers import SentenceTransformer\n\nmodel = SentenceTransformer("all-MiniLM-L6-v2")\n';

export const ragTrack: Track = {
  id: 'rag',
  title: t('RAG and shipping your model', 'RAG dan menerbitkan model'),
  lessons: [
    {
      id: 'embeddings',
      title: t('Chunks and embeddings', 'Potongan teks dan embedding'),
      goal: t('Turn sentences into vectors that carry meaning.', 'Mengubah kalimat menjadi vektor yang membawa makna.'),
      scene: 'retrieval',
      data: { query: 'How heavy can the robot lift?', documents, top: 0 },
      brief: [
        { text: t('A language model does not know your private files. Retrieval finds the right passage first, then the model answers from it.', 'Model bahasa tidak mengetahui berkas pribadimu. Retrieval mencari bagian yang tepat dulu, lalu model menjawab berdasarkan itu.') },
        { text: t('Long documents are cut into chunks. A little overlap keeps a sentence from losing its context.', 'Dokumen panjang dipotong menjadi beberapa bagian. Sedikit tumpang tindih menjaga kalimat agar tidak kehilangan konteks.'), tex: tex`\text{start}_i = i \cdot (\text{size} - \text{overlap})` },
        { text: t('An embedding model turns each chunk into 384 numbers. Similar meaning gives similar directions.', 'Model embedding mengubah tiap potongan menjadi 384 angka. Makna yang mirip menghasilkan arah yang mirip.'), tex: tex`\text{sim}(q, d) = \cos(\vec{q}, \vec{d})` },
      ],
      formula: [
        { tex: tex`\vec{e} = \frac{1}{n}\sum_{t=1}^{n} \vec{h}_t`, note: t('MiniLM averages the vectors of all tokens in the sentence.', 'MiniLM merata-ratakan vektor semua token dalam kalimat.') },
        { tex: tex`\hat{e} = \frac{\vec{e}}{\|\vec{e}\|}`, note: t('Then it scales the length to 1.', 'Lalu panjangnya diskalakan menjadi 1.') },
        { tex: tex`\cos(\hat{q}, \hat{d}) = \hat{q}\cdot\hat{d}`, note: t('With length 1, cosine becomes a plain dot product.', 'Dengan panjang 1, cosinus menjadi dot product biasa.') },
      ],
      probe: 'viz = {"query": question, "documents": [{"text": d, "score": float(s)} for d, s in zip(documents, scores)], "top": 0}',
      task: [
        t('Encode the documents and the question.', 'Ubah dokumen dan pertanyaan menjadi embedding.'),
        t('Compute one similarity score per document.', 'Hitung satu skor kemiripan untuk tiap dokumen.'),
      ],
      starter: `${encoder}${library}question = "How heavy can the robot lift?"\n\nvectors = model.encode(___)\nquery = model.encode(___)\nscores = vectors @ ___\n\nprint(vectors.shape)\nfor document, score in zip(documents, scores):\n    print(round(float(score), 3), document)\n`,
      solution: `${encoder}${library}question = "How heavy can the robot lift?"\n\nvectors = model.encode(documents)\nquery = model.encode(question)\nscores = vectors @ query\n\nprint(vectors.shape)\nfor document, score in zip(documents, scores):\n    print(round(float(score), 3), document)\n`,
      checks: [
        check('vectors.shape == (4, 384)', 'Each document has 384 numbers', 'Setiap dokumen punya 384 angka'),
        check('len(scores) == 4 and int(scores.argmax()) == 1', 'The arm sentence scores highest', 'Kalimat tentang lengan mendapat skor tertinggi'),
      ],
      hints: [
        t('encode accepts a list or a single text.', 'encode menerima list atau satu teks.'),
        t('Matrix @ vector gives one dot product per row.', 'Matriks @ vektor menghasilkan satu dot product per baris.'),
      ],
    },
    {
      id: 'rag-pipeline',
      title: t('Retrieve and build the prompt', 'Mengambil dokumen dan menyusun prompt'),
      goal: t('Join search and generation into a RAG system.', 'Menggabungkan pencarian dan generasi menjadi sistem RAG.'),
      scene: 'retrieval',
      data: { query: 'How heavy can the robot lift?', documents, top: 2 },
      brief: [
        { text: t('Sort the chunks by score and keep the best few.', 'Urutkan potongan menurut skor dan ambil beberapa yang terbaik.'), tex: tex`\text{top-}k`, data: { top: 2 } },
        { text: t('Place them in the prompt with one firm rule: answer only from this context.', 'Masukkan ke prompt dengan satu aturan tegas: jawab hanya dari konteks ini.') },
        { text: t('When nothing scores well, the honest result is "I do not know". A minimum score makes that possible.', 'Kalau tidak ada skor yang bagus, hasil yang jujur adalah "tidak tahu". Skor minimum membuatnya mungkin.'), tex: tex`\max_i s_i < \tau \Rightarrow \text{no answer}` },
      ],
      formula: [
        { tex: tex`R = \underset{d \in D}{\operatorname{top\text{-}k}}\; \cos(\vec{q}, \vec{d})`, note: t('Retrieve.', 'Ambil.') },
        { tex: tex`\text{prompt} = \text{rule} \oplus R \oplus q`, note: t('Augment: join the rule, the passages, and the question.', 'Perkaya: gabungkan aturan, potongan teks, dan pertanyaan.') },
        { tex: tex`P(\text{answer} \mid q, R)`, note: t('Generate: a language model writes from that prompt. Large models do not fit in a browser tab, so here you finish at the prompt.', 'Hasilkan: model bahasa menulis dari prompt itu. Model besar tidak muat di tab browser, jadi di sini kamu berhenti di prompt.') },
      ],
      sliders: [slider('top', t('Passages kept', 'Potongan yang diambil'), 1, 4, 1, 2)],
      probe: '_q = model.encode(question)\nviz = {"query": question, "documents": [{"text": d, "score": float(v @ _q)} for d, v in zip(documents, vectors)], "top": 2}',
      task: [
        t('Return the k documents with the highest scores.', 'Kembalikan k dokumen dengan skor tertinggi.'),
        t('Insert the context and the question into the prompt.', 'Masukkan konteks dan pertanyaan ke dalam prompt.'),
      ],
      starter: `import numpy as np\n${encoder}${library}vectors = model.encode(documents)\n\n\ndef retrieve(question, k=2):\n    scores = vectors @ model.encode(question)\n    best = np.argsort(scores)[::-1][:___]\n    return [documents[i] for i in ___]\n\n\ndef build_prompt(question):\n    context = "\\n".join(retrieve(question))\n    return f"Answer only from the context.\\n\\nContext:\\n{___}\\n\\nQuestion: {___}"\n\n\nquestion = "When can I call the control room?"\nprint(build_prompt(question))\n`,
      solution: `import numpy as np\n${encoder}${library}vectors = model.encode(documents)\n\n\ndef retrieve(question, k=2):\n    scores = vectors @ model.encode(question)\n    best = np.argsort(scores)[::-1][:k]\n    return [documents[i] for i in best]\n\n\ndef build_prompt(question):\n    context = "\\n".join(retrieve(question))\n    return f"Answer only from the context.\\n\\nContext:\\n{context}\\n\\nQuestion: {question}"\n\n\nquestion = "When can I call the control room?"\nprint(build_prompt(question))\n`,
      checks: [
        check('retrieve("When can I call the control room?", 1) == [documents[2]]', 'The best passage comes first', 'Potongan terbaik berada di urutan pertama'),
        check('len(retrieve("night", 3)) == 3', 'k controls how many are returned', 'k mengatur berapa yang dikembalikan'),
        check('documents[2] in build_prompt(question) and question in build_prompt(question)', 'The prompt holds the context and the question', 'Prompt berisi konteks dan pertanyaan'),
      ],
      hints: [
        t('argsort goes from small to large, and [::-1] flips it.', 'argsort mengurutkan dari kecil ke besar, dan [::-1] membaliknya.'),
        t('Inside the f-string, use the variables context and question.', 'Di dalam f-string, pakai variabel context dan question.'),
      ],
    },
    {
      id: 'deploy',
      title: t('Save, serve, and publish', 'Menyimpan, menyajikan, dan menerbitkan'),
      goal: t('Prepare a model for Hugging Face Spaces.', 'Menyiapkan model untuk Hugging Face Spaces.'),
      scene: 'flow',
      data: { nodes: [t('train', 'latih'), t('save', 'simpan'), t('load', 'muat'), t('check input', 'periksa masukan'), t('predict', 'prediksi')], active: 0 },
      brief: [
        { text: t('A trained model lives in memory and disappears when the program ends. Save it to a file.', 'Model yang sudah dilatih hidup di memori dan hilang saat program berakhir. Simpan ke berkas.'), data: { active: 1 } },
        { text: t('The app loads that file once, checks the input, and answers. Never trust input from strangers.', 'Aplikasi memuat berkas itu sekali, memeriksa masukan, lalu menjawab. Jangan pernah percaya masukan dari orang asing.'), data: { active: 3 } },
        { text: t('On Hugging Face Spaces you upload app.py, requirements.txt, and the model file. Gradio turns your predict function into a web page.', 'Di Hugging Face Spaces kamu mengunggah app.py, requirements.txt, dan berkas model. Gradio mengubah fungsi predict menjadi halaman web.'), data: { active: 4 } },
      ],
      formula: [
        { tex: tex`\texttt{gr.Interface(fn=predict, inputs="text", outputs="text").launch()}`, note: t('The line that turns predict into a page. Gradio needs a server, so run it on your computer or in a Space.', 'Baris yang mengubah predict menjadi halaman. Gradio butuh server, jadi jalankan di komputermu atau di Space.') },
        { tex: tex`\texttt{joblib.load} \Rightarrow \text{runs code}`, note: t('Loading a joblib or pickle file can execute code. Open only files that you trust.', 'Memuat berkas joblib atau pickle bisa menjalankan kode. Buka hanya berkas yang kamu percaya.') },
      ],
      probe: 'viz = {"active": 4}',
      task: [
        t('Save the model, then load it into a new variable.', 'Simpan model, lalu muat ke variabel baru.'),
        t('Reject input that does not have exactly 4 numbers.', 'Tolak masukan yang tidak berisi tepat 4 angka.'),
      ],
      starter: 'import joblib\nfrom sklearn.datasets import load_iris\nfrom sklearn.ensemble import RandomForestClassifier\n\niris = load_iris()\nmodel = RandomForestClassifier(n_estimators=50, random_state=0)\nmodel.fit(iris.data, iris.target)\n\njoblib.dump(___, "model.joblib")\nserved = joblib.load(___)\n\n\ndef predict(values):\n    if len(values) != ___:\n        raise ValueError("expected 4 numbers")\n    index = served.predict([values])[0]\n    return str(iris.target_names[index])\n\n\nprint(predict([5.1, 3.5, 1.4, 0.2]))\n',
      solution: 'import joblib\nfrom sklearn.datasets import load_iris\nfrom sklearn.ensemble import RandomForestClassifier\n\niris = load_iris()\nmodel = RandomForestClassifier(n_estimators=50, random_state=0)\nmodel.fit(iris.data, iris.target)\n\njoblib.dump(model, "model.joblib")\nserved = joblib.load("model.joblib")\n\n\ndef predict(values):\n    if len(values) != 4:\n        raise ValueError("expected 4 numbers")\n    index = served.predict([values])[0]\n    return str(iris.target_names[index])\n\n\nprint(predict([5.1, 3.5, 1.4, 0.2]))\n',
      checks: [
        check('served is not model and predict([5.1, 3.5, 1.4, 0.2]) == "setosa"', 'The loaded model predicts setosa', 'Model yang dimuat menebak setosa'),
        check('predict([6.7, 3.0, 5.2, 2.3]) == "virginica"', 'It works for another flower', 'Benar juga untuk bunga lain'),
        check('"!= 4" in _source or "== 4" in _source', 'Input length is checked', 'Panjang masukan diperiksa'),
      ],
      hints: [
        t('dump takes the object first, then the file name.', 'dump menerima objek dulu, lalu nama berkas.'),
        t('Iris has four features.', 'Iris punya empat fitur.'),
      ],
    },
  ],
  challenge: {
    id: 'challenge-rag',
    title: t('A RAG that admits it does not know', 'RAG yang mengaku tidak tahu'),
    goal: t('Combine retrieval with a confidence limit.', 'Menggabungkan retrieval dengan batas keyakinan.'),
    scene: 'retrieval',
    data: { query: '?', documents: documents.map((item) => ({ ...item, score: 0 })), top: 1 },
    brief: [{ text: t('Return the best passage, or None when no document is relevant enough. This one check prevents many invented answers.', 'Kembalikan potongan terbaik, atau None jika tidak ada dokumen yang cukup relevan. Satu pemeriksaan ini mencegah banyak jawaban karangan.') }],
    formula: [{ tex: tex`a(q) = \begin{cases} d_{i^*} & \text{if } s_{i^*} \ge \tau \\ \text{None} & \text{otherwise} \end{cases}`, note: t('Compare the highest score with the limit.', 'Bandingkan skor tertinggi dengan batasnya.') }],
    probe: '_q = "Does the camera work in the dark?"\n_v = model.encode(_q)\nviz = {"query": _q, "documents": [{"text": d, "score": float(v @ _v)} for d, v in zip(documents, vectors)], "top": 1}',
    task: [
      t('Write answer(question, limit=0.35).', 'Tulis answer(question, limit=0.35).'),
      t('Return the best document, or None when its score is below limit.', 'Kembalikan dokumen terbaik, atau None jika skornya di bawah limit.'),
    ],
    starter: `${encoder}${library}vectors = model.encode(documents)\n\n\ndef answer(question, limit=0.35):\n    return documents[0]\n\n\nprint(answer("Does the camera work in the dark?"))\nprint(answer("What is the recipe for fried rice?"))\n`,
    solution: `${encoder}${library}vectors = model.encode(documents)\n\n\ndef answer(question, limit=0.35):\n    scores = vectors @ model.encode(question)\n    best = int(scores.argmax())\n    return documents[best] if scores[best] >= limit else None\n\n\nprint(answer("Does the camera work in the dark?"))\nprint(answer("What is the recipe for fried rice?"))\n`,
    checks: [
      check('answer("Does the camera work in the dark?") == documents[3]', 'A relevant question finds its passage', 'Pertanyaan relevan menemukan potongannya'),
      check('answer("What is the recipe for fried rice?") is None', 'An unrelated question returns None', 'Pertanyaan tak terkait mengembalikan None'),
      check('answer("What is the recipe for fried rice?", limit=-1) is not None', 'The limit can be changed', 'Batasnya bisa diubah'),
    ],
    hints: [
      t('scores.argmax() gives the position of the best document.', 'scores.argmax() memberi posisi dokumen terbaik.'),
      t('Compare scores[best] with limit before you return.', 'Bandingkan scores[best] dengan limit sebelum mengembalikan hasil.'),
    ],
  },
};
