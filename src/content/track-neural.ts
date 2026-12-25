import { boundaryProbe, check, compact, grid, networkFromCode, numeric, slider, t, tex } from './helpers';
import type { Track } from './types';

const moons = 'import torch\nfrom torch import nn\nfrom sklearn.datasets import make_moons\n\nX_data, y_data = make_moons(n_samples=200, noise=0.15, random_state=0)\nX = torch.tensor(X_data, dtype=torch.float32)\ny = torch.tensor(y_data, dtype=torch.float32).reshape(-1, 1)\n\n';
const edgeImage = Array.from({ length: 6 }, () => [0, 0, 0, 9, 9, 9]);

export const neuralTrack: Track = {
  id: 'neural',
  title: t('Neural networks with PyTorch', 'Neural network dengan PyTorch'),
  lessons: [
    {
      id: 'neuron',
      title: t('One neuron', 'Satu neuron'),
      goal: t('Compute weights, bias, and sigmoid by hand.', 'Menghitung bobot, bias, dan sigmoid dengan tangan.'),
      scene: 'network',
      data: { layers: [3, 1], activations: ['Sigmoid'], flow: 1, inputs: [0.5, 0.8, 0.2], weights: [0.4, 0.9, -0.5], bias: 0.1, output: 0.7 },
      brief: [
        { text: t('A neuron multiplies each input by a weight. The weight says how much that input matters.', 'Neuron mengalikan tiap masukan dengan bobot. Bobot menyatakan seberapa penting masukan itu.'), tex: tex`w_1x_1 + w_2x_2 + w_3x_3` },
        { text: t('Then it adds a bias, which moves the point where the neuron starts to react.', 'Lalu ia menambahkan bias, yang menggeser titik saat neuron mulai bereaksi.'), tex: tex`z = \vec{w}\cdot\vec{x} + b` },
        { text: t('Finally an activation bends the result. You already met this whole formula: it is logistic regression.', 'Terakhir, aktivasi membengkokkan hasilnya. Kamu sudah pernah bertemu rumus ini: inilah regresi logistik.'), tex: tex`a = \sigma(z)` },
      ],
      formula: [
        { tex: tex`z = \sum_i w_i x_i + b`, note: t('The weighted sum is a dot product plus a bias.', 'Jumlah berbobot adalah dot product ditambah bias.') },
        { tex: tex`z = 0.4(0.5) + 0.9(0.8) - 0.5(0.2) + 0.1 = 0.92`, note: t('Insert the numbers from the picture.', 'Masukkan angka dari gambar.') },
        { tex: tex`a = \frac{1}{1 + e^{-0.92}} = 0.715`, note: t('The sigmoid turns it into a value between 0 and 1.', 'Sigmoid mengubahnya menjadi nilai antara 0 dan 1.') },
        { tex: ({ w1, b }) => tex`a = \sigma(${(w1 * 0.5 + 0.62 + b).toFixed(2)}) = ${(1 / (1 + Math.exp(-(w1 * 0.5 + 0.62 + b)))).toFixed(3)}`, note: t('Change the first weight and the bias.', 'Ubah bobot pertama dan bias.') },
      ],
      sliders: [slider('w1', t('First weight', 'Bobot pertama'), -3, 3, 0.1, 0.4), slider('b', t('Bias', 'Bias'), -3, 3, 0.1, 0.1)],
      fromSliders: ({ w1, b }) => ({ weights: [w1, 0.9, -0.5], bias: b, output: 1 / (1 + Math.exp(-(w1 * 0.5 + 0.62 + b))) }),
      live: (analysis) => {
        const row = (value: unknown) => grid([value])?.[0];
        const x = row(analysis.values?.x);
        const w = row(analysis.values?.w);
        return x && w && x.length === w.length ? compact({ layers: [x.length, 1], inputs: x, weights: w, bias: numeric(analysis.values?.b) }) : {};
      },
      probe: 'viz = {"inputs": x, "weights": w, "bias": float(b), "output": float(a)}',
      task: [
        t('Compute the weighted sum z.', 'Hitung jumlah berbobot z.'),
        t('Pass z through the sigmoid.', 'Lewatkan z melalui sigmoid.'),
      ],
      starter: 'import torch\n\nx = torch.tensor([0.5, 0.8, 0.2])\nw = torch.tensor([0.4, 0.9, -0.5])\nb = 0.1\n\nz = ___\na = torch.sigmoid(___)\n\nprint(z)\nprint(a)\n',
      solution: 'import torch\n\nx = torch.tensor([0.5, 0.8, 0.2])\nw = torch.tensor([0.4, 0.9, -0.5])\nb = 0.1\n\nz = torch.dot(w, x) + b\na = torch.sigmoid(z)\n\nprint(z)\nprint(a)\n',
      checks: [
        check('abs(float(z) - (float((w * x).sum()) + b)) < 1e-5', 'z is the weighted sum plus the bias', 'z adalah jumlah berbobot ditambah bias'),
        check('abs(float(a) - float(torch.sigmoid(z))) < 1e-6', 'a is the sigmoid of z', 'a adalah sigmoid dari z'),
      ],
      hints: [
        t('torch.dot(w, x) multiplies and sums in one call.', 'torch.dot(w, x) mengalikan dan menjumlahkan dalam satu panggilan.'),
        t('Do not forget to add b.', 'Jangan lupa menambahkan b.'),
      ],
    },
    {
      id: 'layers',
      title: t('Layers in PyTorch', 'Layer di PyTorch'),
      goal: t('Type a network and watch it appear above.', 'Mengetik jaringan dan melihatnya muncul di atas.'),
      scene: 'network',
      data: { layers: [6, 8, 4, 1], activations: ['ReLU', 'ReLU', 'Sigmoid'], flow: 1 },
      brief: [
        { text: t('nn.Linear(6, 8) connects 6 inputs to 8 neurons. Every line in the picture is one weight.', 'nn.Linear(6, 8) menghubungkan 6 masukan ke 8 neuron. Setiap garis di gambar adalah satu bobot.'), data: { layers: [6, 8], activations: [''] } },
        { text: t('The output size of one layer must equal the input size of the next.', 'Ukuran keluaran satu layer harus sama dengan ukuran masukan layer berikutnya.'), data: { layers: [6, 8, 4], activations: ['ReLU', ''] } },
        { text: t('Edit the numbers in the code and this drawing follows while you type.', 'Ubah angka di kode dan gambar ini mengikuti saat kamu mengetik.'), data: { layers: [6, 8, 4, 1], activations: ['ReLU', 'ReLU', 'Sigmoid'] } },
      ],
      formula: [
        { tex: tex`\vec{a}^{(1)} = \operatorname{ReLU}(W^{(1)}\vec{x} + \vec{b}^{(1)})`, note: t('The first layer: a matrix product, a bias, a bend.', 'Layer pertama: perkalian matriks, bias, lalu lengkungan.') },
        { tex: tex`\vec{a}^{(2)} = \operatorname{ReLU}(W^{(2)}\vec{a}^{(1)} + \vec{b}^{(2)})`, note: t('The second layer reads the output of the first.', 'Layer kedua membaca keluaran layer pertama.') },
        { tex: tex`\#\theta = \sum_l (n_{l-1} \cdot n_l + n_l)`, note: t('Weights plus biases for every layer.', 'Bobot ditambah bias untuk setiap layer.') },
        { tex: ({ hidden }) => tex`6\cdot ${hidden} + ${hidden} + ${hidden} \cdot 1 + 1 = ${8 * hidden + 1}`, note: t('Parameters of a 6, hidden, 1 network.', 'Jumlah parameter jaringan 6, tersembunyi, 1.') },
      ],
      sliders: [slider('hidden', t('Hidden neurons', 'Neuron tersembunyi'), 1, 16, 1, 8)],
      fromSliders: ({ hidden }) => ({ layers: [6, hidden, 1], activations: ['ReLU', 'Sigmoid'] }),
      live: networkFromCode,
      probe: 'viz = {"layers": [model[0].in_features] + [m.out_features for m in model if isinstance(m, nn.Linear)]}',
      task: [
        t('Build a network with 6 inputs, hidden layers of 8 and 4 neurons, and 1 output.', 'Buat jaringan dengan 6 masukan, layer tersembunyi 8 dan 4 neuron, dan 1 keluaran.'),
        t('Count all parameters.', 'Hitung semua parameternya.'),
      ],
      starter: 'import torch\nfrom torch import nn\n\nmodel = nn.Sequential(\n    nn.Linear(6, 8),\n    nn.ReLU(),\n    nn.Linear(___, ___),\n    nn.ReLU(),\n    nn.Linear(___, 1),\n    nn.Sigmoid(),\n)\n\nx = torch.randn(32, 6)\noutput = model(x)\ntotal = sum(p.___() for p in model.parameters())\n\nprint(model)\nprint(output.shape)\nprint(total)\n',
      solution: 'import torch\nfrom torch import nn\n\nmodel = nn.Sequential(\n    nn.Linear(6, 8),\n    nn.ReLU(),\n    nn.Linear(8, 4),\n    nn.ReLU(),\n    nn.Linear(4, 1),\n    nn.Sigmoid(),\n)\n\nx = torch.randn(32, 6)\noutput = model(x)\ntotal = sum(p.numel() for p in model.parameters())\n\nprint(model)\nprint(output.shape)\nprint(total)\n',
      checks: [
        check('[(m.in_features, m.out_features) for m in model if isinstance(m, nn.Linear)] == [(6, 8), (8, 4), (4, 1)]', 'The layers are 6, 8, 4, 1', 'Layernya 6, 8, 4, 1'),
        check('tuple(output.shape) == (32, 1)', '32 samples give 32 outputs', '32 sampel menghasilkan 32 keluaran'),
        check('total == 97', 'There are 97 parameters', 'Ada 97 parameter'),
      ],
      hints: [
        t('The previous layer gives 8, so the next one must take 8.', 'Layer sebelumnya menghasilkan 8, jadi layer berikutnya harus menerima 8.'),
        t('numel() returns how many numbers a tensor holds.', 'numel() mengembalikan banyaknya angka dalam sebuah tensor.'),
      ],
    },
    {
      id: 'softmax-loss',
      title: t('Softmax and cross-entropy', 'Softmax dan cross-entropy'),
      goal: t('Turn raw scores into probabilities and measure surprise.', 'Mengubah skor mentah menjadi probabilitas dan mengukur kejutannya.'),
      scene: 'bars',
      data: { labels: [t('cat', 'kucing'), t('dog', 'anjing'), t('bird', 'burung')], values: [66, 24, 10], unit: '%' },
      brief: [
        { text: t('The last layer gives raw scores called logits. They can be any number.', 'Layer terakhir memberi skor mentah yang disebut logit. Nilainya bisa angka apa pun.'), tex: tex`\vec{z} = (2,\; 1,\; 0.1)`, data: { values: [2, 1, 0.1], unit: '' } },
        { text: t('Softmax makes them positive and lets them sum to 1.', 'Softmax membuatnya positif dan berjumlah 1.'), tex: tex`p_i = \frac{e^{z_i}}{\sum_j e^{z_j}}`, data: { values: [66, 24, 10], unit: '%' } },
        { text: t('Cross-entropy looks only at the probability given to the true class. High confidence in a wrong answer costs a lot.', 'Cross-entropy hanya melihat probabilitas untuk kelas yang benar. Terlalu yakin pada jawaban salah biayanya mahal.'), tex: tex`L = -\log p_{y}` },
      ],
      formula: [
        { tex: tex`p_i = \frac{e^{z_i}}{\sum_j e^{z_j}}`, note: t('Exponentiate, then normalize.', 'Pangkatkan e, lalu normalkan.') },
        { tex: tex`L = -\sum_i y_i \log p_i = -\log p_y`, note: t('The labels are 0 except at the true class, so one term is left.', 'Label bernilai 0 kecuali di kelas yang benar, jadi tersisa satu suku.') },
        { tex: tex`\frac{\partial L}{\partial z_i} = p_i - y_i`, note: t('The gradient is simply prediction minus truth.', 'Gradiennya hanyalah prediksi dikurangi kebenaran.') },
        {
          tex: ({ z1 }) => {
            const p = Math.exp(z1) / (Math.exp(z1) + Math.exp(1) + Math.exp(0.1));
            return tex`p_1 = ${p.toFixed(3)}, \quad L = -\log(${p.toFixed(3)}) = ${(-Math.log(p)).toFixed(3)}`;
          },
          note: t('Raise the first logit and the loss falls.', 'Naikkan logit pertama dan loss-nya turun.'),
        },
      ],
      sliders: [slider('z1', t('First logit', 'Logit pertama'), -3, 6, 0.1, 2)],
      fromSliders: ({ z1 }) => {
        const raw = [z1, 1, 0.1].map(Math.exp);
        const sum = raw.reduce((a, b) => a + b, 0);
        return { values: raw.map((value) => Math.round((value / sum) * 1000) / 10), unit: '%' };
      },
      probe: 'viz = {"values": [round(v * 100, 1) for v in probability[0].tolist()], "unit": "%"}',
      task: [
        t('Write softmax with torch.exp.', 'Tulis softmax dengan torch.exp.'),
        t('Compute the loss for the true class 0.', 'Hitung loss untuk kelas yang benar, yaitu 0.'),
      ],
      starter: 'import torch\nfrom torch import nn\n\nlogits = torch.tensor([[2.0, 1.0, 0.1]])\ntarget = torch.tensor([0])\n\nraised = torch.exp(logits)\nprobability = ___\nloss = -torch.log(probability[0, ___])\n\nprint(probability)\nprint(loss)\nprint(nn.CrossEntropyLoss()(logits, target))\n',
      solution: 'import torch\nfrom torch import nn\n\nlogits = torch.tensor([[2.0, 1.0, 0.1]])\ntarget = torch.tensor([0])\n\nraised = torch.exp(logits)\nprobability = raised / raised.sum()\nloss = -torch.log(probability[0, 0])\n\nprint(probability)\nprint(loss)\nprint(nn.CrossEntropyLoss()(logits, target))\n',
      checks: [
        check('torch.allclose(probability, torch.softmax(logits, dim=1), atol=1e-5)', 'The probabilities equal softmax', 'Probabilitasnya sama dengan softmax'),
        check('abs(float(loss) - float(nn.CrossEntropyLoss()(logits, target))) < 1e-5', 'The loss equals nn.CrossEntropyLoss', 'Loss sama dengan nn.CrossEntropyLoss'),
      ],
      hints: [
        t('Divide by the sum of all raised values.', 'Bagi dengan jumlah semua nilai yang sudah dipangkatkan.'),
        t('The true class is index 0.', 'Kelas yang benar ada di indeks 0.'),
      ],
    },
    {
      id: 'backprop',
      title: t('Backpropagation', 'Backpropagation'),
      goal: t('Trace the blame from the loss back to each weight.', 'Menelusuri penyebab kesalahan dari loss kembali ke tiap bobot.'),
      scene: 'network',
      data: { layers: [2, 3, 1], activations: ['ReLU', ''], flow: 1 },
      brief: [
        { text: t('The forward pass moves left to right and ends in a prediction and a loss.', 'Forward pass bergerak dari kiri ke kanan dan berakhir pada prediksi dan loss.'), data: { flow: 1 } },
        { text: t('The backward pass returns and asks each weight: how much did you add to this mistake?', 'Backward pass berjalan balik dan bertanya pada tiap bobot: seberapa besar sumbanganmu pada kesalahan ini?'), data: { flow: -1 } },
        { text: t('The chain rule answers by multiplying small derivatives along the path. PyTorch does this in loss.backward().', 'Aturan rantai menjawabnya dengan mengalikan turunan kecil di sepanjang jalur. PyTorch melakukannya di loss.backward().'), tex: tex`\frac{dL}{dw} = \frac{dL}{d\hat{y}}\cdot\frac{d\hat{y}}{dw}`, data: { flow: -1 } },
      ],
      formula: [
        { tex: tex`\hat{y} = wx + b, \quad L = (\hat{y} - y)^2`, note: t('The smallest network: one weight, one bias.', 'Jaringan terkecil: satu bobot, satu bias.') },
        { tex: tex`\frac{\partial L}{\partial \hat{y}} = 2(\hat{y} - y)`, note: t('How the loss reacts to the prediction.', 'Bagaimana loss bereaksi terhadap prediksi.') },
        { tex: tex`\frac{\partial \hat{y}}{\partial w} = x, \quad \frac{\partial \hat{y}}{\partial b} = 1`, note: t('How the prediction reacts to each parameter.', 'Bagaimana prediksi bereaksi terhadap tiap parameter.') },
        { tex: tex`\frac{\partial L}{\partial w} = 2(\hat{y} - y)\,x, \quad \frac{\partial L}{\partial b} = 2(\hat{y} - y)`, note: t('Multiply along the path.', 'Kalikan di sepanjang jalur.') },
        { tex: ({ w }) => tex`\frac{\partial L}{\partial w} = 2(${(w * 3 + 1).toFixed(1)} - 10)\cdot 3 = ${(6 * (w * 3 + 1 - 10)).toFixed(1)}`, note: t('With x = 3, b = 1, and y = 10. The gradient is zero when w = 3.', 'Dengan x = 3, b = 1, dan y = 10. Gradiennya nol saat w = 3.') },
      ],
      sliders: [slider('w', t('Weight w', 'Bobot w'), -2, 6, 0.1, 2)],
      probe: 'viz = {"layers": [1, 1], "activations": [""], "flow": -1, "inputs": [float(x)], "weights": [float(w)], "bias": float(b), "output": float(prediction)}',
      task: [
        t('Ask PyTorch to track the gradient of w.', 'Minta PyTorch melacak gradien w.'),
        t('Run the backward pass, then confirm it with your own chain rule.', 'Jalankan backward pass, lalu buktikan dengan aturan rantai buatanmu.'),
      ],
      starter: 'import torch\n\nx = torch.tensor(3.0)\ny = torch.tensor(10.0)\nw = torch.tensor(2.0, requires_grad=___)\nb = torch.tensor(1.0, requires_grad=True)\n\nprediction = w * x + b\nloss = (prediction - y) ** 2\nloss.___()\n\nby_hand = 2 * (prediction.item() - 10) * ___\n\nprint(w.grad, b.grad)\nprint(by_hand)\n',
      solution: 'import torch\n\nx = torch.tensor(3.0)\ny = torch.tensor(10.0)\nw = torch.tensor(2.0, requires_grad=True)\nb = torch.tensor(1.0, requires_grad=True)\n\nprediction = w * x + b\nloss = (prediction - y) ** 2\nloss.backward()\n\nby_hand = 2 * (prediction.item() - 10) * 3\n\nprint(w.grad, b.grad)\nprint(by_hand)\n',
      checks: [
        check('w.grad is not None and float(w.grad) == -18', 'The gradient of w is -18', 'Gradien w adalah -18'),
        check('abs(float(by_hand) - float(w.grad)) < 1e-6', 'Your chain rule agrees with PyTorch', 'Aturan rantaimu cocok dengan PyTorch'),
      ],
      hints: [
        t('requires_grad is a bool.', 'requires_grad bertipe bool.'),
        t('The derivative of w * x with respect to w is x, which is 3.', 'Turunan w * x terhadap w adalah x, yaitu 3.'),
      ],
    },
    {
      id: 'training-loop',
      title: t('The training loop', 'Training loop'),
      goal: t('Train a real network and watch its border bend.', 'Melatih jaringan sungguhan dan melihat batasnya melengkung.'),
      scene: 'plane',
      data: { points: [], bounds: [-1.5, 2.5, -1, 1.5] },
      brief: [
        { text: t('Two moon shapes hold each other. No straight line can separate them, so we need hidden layers.', 'Dua bentuk bulan sabit saling mengait. Tidak ada garis lurus yang bisa memisahkannya, jadi kita butuh hidden layer.'), data: { points: Array.from({ length: 60 }, (_, i) => { const a = (i % 30) * (Math.PI / 29); return i < 30 ? [Math.cos(a), Math.sin(a), 0] : [1 - Math.cos(a), 0.5 - Math.sin(a), 1]; }) } },
        { text: t('Every round does five things: predict, measure the loss, clear old gradients, go backward, update.', 'Setiap putaran melakukan lima hal: prediksi, ukur loss, bersihkan gradien lama, backward, perbarui.'), tex: tex`\theta \leftarrow \theta - \eta \nabla_\theta L` },
        { text: t('After you run it, the background shows what the network believes at every position.', 'Setelah dijalankan, latar belakang menunjukkan keyakinan jaringan di setiap posisi.') },
      ],
      formula: [
        { tex: tex`\hat{y} = f_\theta(X)`, note: t('1. Predict with the current weights.', '1. Prediksi dengan bobot saat ini.') },
        { tex: tex`L = -\frac{1}{n}\sum_i \left[y_i \log \hat{y}_i + (1 - y_i)\log(1 - \hat{y}_i)\right]`, note: t('2. Measure with binary cross-entropy.', '2. Ukur dengan binary cross-entropy.') },
        { tex: tex`g = \nabla_\theta L`, note: t('3 and 4. Clear the old gradients and compute the new ones.', '3 dan 4. Bersihkan gradien lama dan hitung yang baru.') },
        { tex: tex`\theta \leftarrow \theta - \eta \cdot \operatorname{Adam}(g)`, note: t('5. Update. Adam adjusts the step size for each weight.', '5. Perbarui. Adam mengatur ukuran langkah untuk tiap bobot.') },
      ],
      probe: `${boundaryProbe('model(torch.tensor(_G, dtype=torch.float32)).detach().numpy()', 'X_data', 'y_data')}\nviz["losses"] = losses[::4]`,
      task: [
        t('Order the training steps: clear, backward, update.', 'Urutkan langkah pelatihan: bersihkan, backward, perbarui.'),
        t('Reach an accuracy above 95 percent.', 'Capai akurasi di atas 95 persen.'),
      ],
      starter: `${moons}model = nn.Sequential(\n    nn.Linear(2, 16),\n    nn.ReLU(),\n    nn.Linear(16, 16),\n    nn.ReLU(),\n    nn.Linear(16, 1),\n    nn.Sigmoid(),\n)\ncriterion = nn.BCELoss()\noptimizer = torch.optim.Adam(model.parameters(), lr=0.02)\nlosses = []\n\nfor epoch in range(300):\n    prediction = model(X)\n    loss = criterion(prediction, y)\n    optimizer.___()\n    loss.___()\n    optimizer.___()\n    losses.append(loss.item())\n\naccuracy = ((model(X) > 0.5) == y).float().mean().item()\nprint(f"loss {losses[0]:.3f} -> {losses[-1]:.3f}")\nprint(f"accuracy {accuracy:.1%}")\n`,
      solution: `${moons}model = nn.Sequential(\n    nn.Linear(2, 16),\n    nn.ReLU(),\n    nn.Linear(16, 16),\n    nn.ReLU(),\n    nn.Linear(16, 1),\n    nn.Sigmoid(),\n)\ncriterion = nn.BCELoss()\noptimizer = torch.optim.Adam(model.parameters(), lr=0.02)\nlosses = []\n\nfor epoch in range(300):\n    prediction = model(X)\n    loss = criterion(prediction, y)\n    optimizer.zero_grad()\n    loss.backward()\n    optimizer.step()\n    losses.append(loss.item())\n\naccuracy = ((model(X) > 0.5) == y).float().mean().item()\nprint(f"loss {losses[0]:.3f} -> {losses[-1]:.3f}")\nprint(f"accuracy {accuracy:.1%}")\n`,
      checks: [
        check('losses[-1] < losses[0] * 0.5', 'The loss fell by more than half', 'Loss turun lebih dari separuh'),
        check('((model(X) > 0.5) == y).float().mean().item() > 0.95', 'Accuracy is above 95 percent', 'Akurasi di atas 95 persen'),
      ],
      hints: [
        t('The three names are zero_grad, backward, and step.', 'Ketiga namanya adalah zero_grad, backward, dan step.'),
        t('Clearing comes before backward. Clearing after it would erase the new gradients.', 'Pembersihan dilakukan sebelum backward. Kalau sesudahnya, gradien baru ikut terhapus.'),
      ],
    },
    {
      id: 'convolution',
      title: t('Convolution', 'Konvolusi'),
      goal: t('Slide a small filter to find edges in an image.', 'Menggeser filter kecil untuk menemukan tepi pada gambar.'),
      scene: 'conv',
      data: { image: edgeImage, kernel: [[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]] },
      brief: [
        { text: t('An image is a grid of brightness values. This one is dark on the left and bright on the right.', 'Gambar adalah kisi nilai kecerahan. Yang ini gelap di kiri dan terang di kanan.') },
        { text: t('A 3 by 3 filter slides over it. At each stop, multiply the pairs and add them up.', 'Filter 3 kali 3 digeser di atasnya. Di tiap posisi, kalikan pasangannya lalu jumlahkan.'), tex: tex`Y_{ij} = \sum_{m,n} X_{i+m,\,j+n}\, K_{mn}` },
        { text: t('This filter answers strongly where dark meets bright. A CNN learns its own filters during training.', 'Filter ini merespons kuat di pertemuan gelap dan terang. CNN mempelajari filternya sendiri saat pelatihan.') },
      ],
      formula: [
        { tex: tex`Y_{ij} = \sum_{m=0}^{2}\sum_{n=0}^{2} X_{i+m,\,j+n}\, K_{mn}`, note: t('One output cell is a dot product between the filter and a patch.', 'Satu sel hasil adalah dot product antara filter dan potongan gambar.') },
        { tex: tex`3(-1 \cdot 0 + 0 \cdot 0 + 1 \cdot 9) = 27`, note: t('A patch that crosses the edge gives a strong answer.', 'Potongan yang melewati tepi menghasilkan jawaban kuat.') },
        { tex: tex`n_{out} = \left\lfloor \frac{n + 2p - k}{s} \right\rfloor + 1`, note: t('Output size from input n, padding p, filter k, and stride s.', 'Ukuran hasil dari masukan n, padding p, filter k, dan stride s.') },
        { tex: ({ n, p }) => tex`\left\lfloor \frac{${n} + 2\cdot ${p} - 3}{1} \right\rfloor + 1 = ${n + 2 * p - 2}`, note: t('With a filter of 3 and a stride of 1.', 'Dengan filter 3 dan stride 1.') },
      ],
      sliders: [slider('n', t('Input size n', 'Ukuran masukan n'), 4, 28, 1, 6), slider('p', t('Padding p', 'Padding p'), 0, 3, 1, 0)],
      live: (analysis) => {
        const kernel = grid(analysis.values?.kernel);
        return kernel?.length === 3 && kernel[0].length === 3 ? { kernel } : {};
      },
      probe: 'viz = {"image": image.tolist(), "kernel": kernel.tolist()}',
      task: [
        t('Take the 3 by 3 patch that starts at row i and column j.', 'Ambil potongan 3 kali 3 yang dimulai dari baris i dan kolom j.'),
        t('Multiply it by the kernel and sum.', 'Kalikan dengan kernel lalu jumlahkan.'),
      ],
      starter: 'import torch\nimport torch.nn.functional as F\n\nimage = torch.zeros(6, 6)\nimage[:, 3:] = 9.0\nkernel = torch.tensor([[-1.0, 0.0, 1.0], [-1.0, 0.0, 1.0], [-1.0, 0.0, 1.0]])\n\noutput = torch.zeros(4, 4)\nfor i in range(4):\n    for j in range(4):\n        patch = image[i:___, j:___]\n        output[i, j] = ___\n\nreference = F.conv2d(image.reshape(1, 1, 6, 6), kernel.reshape(1, 1, 3, 3))\n\nprint(output)\nprint(torch.equal(output, reference[0, 0]))\n',
      solution: 'import torch\nimport torch.nn.functional as F\n\nimage = torch.zeros(6, 6)\nimage[:, 3:] = 9.0\nkernel = torch.tensor([[-1.0, 0.0, 1.0], [-1.0, 0.0, 1.0], [-1.0, 0.0, 1.0]])\n\noutput = torch.zeros(4, 4)\nfor i in range(4):\n    for j in range(4):\n        patch = image[i:i + 3, j:j + 3]\n        output[i, j] = (patch * kernel).sum()\n\nreference = F.conv2d(image.reshape(1, 1, 6, 6), kernel.reshape(1, 1, 3, 3))\n\nprint(output)\nprint(torch.equal(output, reference[0, 0]))\n',
      checks: [
        check('torch.equal(output, reference[0, 0])', 'Your loop equals F.conv2d', 'Perulanganmu sama dengan F.conv2d'),
        check('float(output.max()) == 27', 'The edge gives 27', 'Bagian tepi menghasilkan 27'),
      ],
      hints: [
        t('A slice ends before its last index, so 3 rows from i is i:i + 3.', 'Potongan berhenti sebelum indeks terakhirnya, jadi 3 baris dari i adalah i:i + 3.'),
        t('Use * for the pairs, then .sum().', 'Pakai * untuk pasangannya, lalu .sum().'),
      ],
    },
  ],
  challenge: {
    id: 'challenge-neural',
    title: t('Classify iris with your own network', 'Klasifikasi iris dengan jaringanmu'),
    goal: t('Write model, loss, optimizer, and loop without a template.', 'Menulis model, loss, optimizer, dan loop tanpa kerangka.'),
    scene: 'network',
    data: { layers: [4, 3], activations: [''], flow: 1 },
    brief: [{ text: t('Four features go in, three classes come out. The number of layers and neurons is your decision.', 'Empat fitur masuk, tiga kelas keluar. Jumlah layer dan neuron adalah keputusanmu.') }],
    formula: [{ tex: tex`L = -\frac{1}{n}\sum_i \log p_{i, y_i}`, note: t('With three classes, use nn.CrossEntropyLoss on raw logits.', 'Untuk tiga kelas, pakai nn.CrossEntropyLoss pada logit mentah.') }],
    live: networkFromCode,
    probe: 'viz = {"flow": -1}',
    task: [
      t('Define model with 4 inputs, at least one hidden layer, and 3 outputs.', 'Definisikan model dengan 4 masukan, minimal satu hidden layer, dan 3 keluaran.'),
      t('Train it on X_train and y_train. Test accuracy must exceed 90 percent.', 'Latih dengan X_train dan y_train. Akurasi uji harus lebih dari 90 persen.'),
    ],
    starter: 'import torch\nfrom torch import nn\nfrom sklearn.datasets import load_iris\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.preprocessing import StandardScaler\n\nX, y = load_iris(return_X_y=True)\nX_train, X_test, y_train, y_test = train_test_split(\n    X, y, stratify=y, random_state=0\n)\nscaler = StandardScaler().fit(X_train)\nX_train = torch.tensor(scaler.transform(X_train), dtype=torch.float32)\nX_test = torch.tensor(scaler.transform(X_test), dtype=torch.float32)\ny_train = torch.tensor(y_train)\ny_test = torch.tensor(y_test)\n\nmodel = nn.Sequential(nn.Linear(4, 3))\n\naccuracy = (model(X_test).argmax(1) == y_test).float().mean().item()\nprint(accuracy)\n',
    solution: 'import torch\nfrom torch import nn\nfrom sklearn.datasets import load_iris\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.preprocessing import StandardScaler\n\nX, y = load_iris(return_X_y=True)\nX_train, X_test, y_train, y_test = train_test_split(\n    X, y, stratify=y, random_state=0\n)\nscaler = StandardScaler().fit(X_train)\nX_train = torch.tensor(scaler.transform(X_train), dtype=torch.float32)\nX_test = torch.tensor(scaler.transform(X_test), dtype=torch.float32)\ny_train = torch.tensor(y_train)\ny_test = torch.tensor(y_test)\n\nmodel = nn.Sequential(nn.Linear(4, 16), nn.ReLU(), nn.Linear(16, 3))\ncriterion = nn.CrossEntropyLoss()\noptimizer = torch.optim.Adam(model.parameters(), lr=0.02)\n\nfor epoch in range(150):\n    loss = criterion(model(X_train), y_train)\n    optimizer.zero_grad()\n    loss.backward()\n    optimizer.step()\n\naccuracy = (model(X_test).argmax(1) == y_test).float().mean().item()\nprint(accuracy)\n',
    checks: [
      check('sum(isinstance(m, nn.Linear) for m in model.modules()) >= 2', 'There is at least one hidden layer', 'Ada minimal satu hidden layer'),
      check('tuple(model(X_test).shape) == (len(X_test), 3)', 'The model gives 3 scores per flower', 'Model memberi 3 skor per bunga'),
      check('(model(X_test).argmax(1) == y_test).float().mean().item() > 0.9', 'Test accuracy is above 90 percent', 'Akurasi uji di atas 90 persen'),
    ],
    hints: [
      t('Reuse the loop from the previous lesson and swap the loss function.', 'Pakai lagi loop dari pelajaran sebelumnya dan ganti fungsi loss-nya.'),
      t('End the model with Linear(…, 3), without Softmax.', 'Akhiri model dengan Linear(…, 3), tanpa Softmax.'),
    ],
  },
};
