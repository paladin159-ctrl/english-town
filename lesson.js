/* Nội dung Lớp học: từ và mẫu câu của bộ đề ôn tập học kỳ 1, Tiếng Anh 1. Cách chơi nằm ở class.js.
   Thêm từ / câu ở đây rồi chạy: node tools/tts/make-voices.mjs. Hình của từ nằm ở img/w/<từ>.webp (make-words.mjs). */

// Từ có hình
const LW = {
  ball: 'quả bóng', bike: 'xe đạp', book: 'quyển sách', cake: 'bánh kem', car: 'ô tô', cat: 'con mèo', cup: 'cái tách',
  apple: 'quả táo', bag: 'cái cặp', can: 'lon nước', hat: 'cái mũ', desk: 'cái bàn học', dog: 'con chó', door: 'cánh cửa', duck: 'con vịt',
  chips: 'khoai tây chiên', chicken: 'thịt gà', fish: 'cá', milk: 'sữa', bell: 'cái chuông', pen: 'bút mực', pencil: 'bút chì', red: 'màu đỏ',
  garden: 'khu vườn', gate: 'cái cổng', girl: 'bạn gái', goat: 'con dê', hair: 'tóc', hand: 'bàn tay', head: 'cái đầu', horse: 'con ngựa',
};
// Từ không có hình
const LF = { like: 'thích', have: 'có', touch: 'chạm vào', bye: 'tạm biệt', hi: 'xin chào', am: 'là', your: 'của bạn', my: 'của tôi', bill: 'tên Bill', mary: 'tên Mary', lucy: 'tên Lucy', ba: 'tên Ba' };
// Hình dễ hiểu nhầm lẫn nhau: không đặt cạnh nhau làm phương án
const LCLASH = [['head', 'hair'], ['girl', 'hair'], ['girl', 'head'], ['girl', 'hand'], ['gate', 'garden']];
// Từ dễ nghe lẫn
const LNEAR = [['pen', 'pencil'], ['cup', 'car'], ['goat', 'gate'], ['hand', 'hat'], ['head', 'hair'], ['duck', 'dog'], ['cat', 'car'], ['door', 'desk'], ['ball', 'bell'], ['bag', 'book'], ['cake', 'bike'], ['chips', 'chicken'], ['fish', 'milk'], ['can', 'cat'], ['girl', 'garden'], ['horse', 'hat'], ['apple', 'bag']];

// Câu. pic: 'từ' = một hình; 'a+b' = a đứng gần b; 'a@garden' = a ở trong vườn; 'người=Tên' = người có bảng tên
// key: từ để trống. slot: loại từ của chỗ trống, dùng để chọn phương án sai khi không có hình
const LS = [];
const ls = (en, vi, pic, key, slot) => LS.push({ en, vi, pic, key, slot });
const cap = (t) => t[0].toUpperCase() + t.slice(1);
// Bài 1: chào hỏi
ls("Hi, I'm Bill.", 'Xin chào, tôi là Bill.', 'tom=Bill', 'Bill', 'name');
ls("Hi, I'm Mary.", 'Xin chào, tôi là Mary.', 'girl=Mary', 'Mary', 'name');
ls('Bye, Ba.', 'Tạm biệt, Ba.', 'tom=Ba', 'Ba', 'name');
ls('Bye, Lucy.', 'Tạm biệt, Lucy.', 'girl=Lucy', 'Lucy', 'name');
// Bài 2 và 3: có, của tôi; Bài 4: đây là
for (const [w, vi] of Object.entries({ cake: 'một cái bánh kem', car: 'một chiếc ô tô', cat: 'một con mèo', cup: 'một cái tách', desk: 'một cái bàn học', can: 'một lon nước', horse: 'một con ngựa' })) ls(`I have a ${w}.`, `Tôi có ${vi}.`, w, w, 'noun');
for (const w of ['bag', 'hat', 'book', 'pen', 'ball', 'desk']) ls(`This is my ${w}.`, `Đây là ${LW[w]} của tôi.`, w, w, 'noun');
for (const w of ['duck', 'dog', 'door', 'cat', 'goat', 'bike']) ls(`This is a ${w}.`, `Đây là một ${LW[w]}.`, w, w, 'noun');
// Bài 5: thích
for (const w of ['chicken', 'milk', 'chips', 'fish']) ls(`I like ${w}.`, `Tôi thích ${LW[w]}.`, w, w, 'food');
ls('I like fish and chips.', 'Tôi thích cá và khoai tây chiên.', 'fish_and_chips', 'like', 'verb');
// Bài 6: đồ vật màu đỏ
for (const w of ['pen', 'pencil', 'bell', 'car']) ls(`It's a red ${w}.`, `Đó là một ${w === 'pencil' ? 'cây bút chì' : w === 'pen' ? 'cây bút mực' : w === 'car' ? 'chiếc ô tô' : LW[w]} màu đỏ.`, w === 'car' ? 'car' : 'red_' + w, w === 'pencil' ? 'red' : w, w === 'pencil' ? 'adj' : 'noun');
// Bài 7: có một... trong vườn
ls("There's a garden.", 'Có một khu vườn.', 'garden', 'garden', 'noun');
ls("There's a goat in the garden.", 'Có một con dê trong vườn.', 'goat@garden', 'goat', 'noun');
ls("There's a horse in the garden.", 'Có một con ngựa trong vườn.', 'horse@garden', 'horse', 'noun');
ls("There's a girl near the gate.", 'Có một bạn gái gần cái cổng.', 'girl+gate', 'girl', 'noun');
ls("There's a horse near the car.", 'Có một con ngựa gần chiếc ô tô.', 'horse+car', 'horse', 'noun');
// Bài 8: chạm vào
for (const w of ['head', 'hair', 'hand']) ls(`Touch your ${w}.`, `Hãy chạm vào ${w === 'head' ? 'đầu' : LW[w]} của bạn.`, w, w, 'body');
// Phương án sai khi chỉ có chữ: chắc chắn không hợp câu
const LODD = { name: ['apple', 'bag', 'like', 'gate'], noun: ['like', 'touch', 'have', 'your'], food: ['desk', 'gate', 'door', 'touch'], body: ['like', 'have', 'hi', 'bye'], verb: ['am', 'bell', 'your'], adj: ['like', 'have', 'milk'] };

// Trò: [tên, nghĩa, lời dặn, nghĩa lời dặn, số câu]
const LESSONS = {
  listen: ['Listen', 'Nghe và chọn', 'Listen and choose!', 'Nghe rồi chọn', 6],
  letters: ['Letters', 'Ghép chữ cái', 'Make the word!', 'Ghép cho đủ chữ cái', 6],
  choose: ['A, B, C', 'Chọn đáp án đúng', 'Choose the word!', 'Chọn từ đúng cho câu', 6],
  order: ['Word train', 'Xếp từ thành câu', 'Make the sentence!', 'Xếp các toa tàu thành câu', 5],
  fill: ['School bag', 'Điền từ vào câu', 'Fill in the blanks!', 'Lấy từ trong cặp điền vào chỗ trống', 1],
  read: ['Read', 'Đọc và nối hình', 'Read and match!', 'Đọc câu rồi nối với hình', 2],
};
const LTEST = ['Test', 'Thi thử 10 câu', 'Test time! Good luck!'];
const LITEMS = (g) => (g === 'letters' ? Object.keys(LW) : LS.map((s) => s.en));

function lessonLines(add, heroes) {
  for (const w of [...Object.keys(LW), ...Object.keys(LF)]) add(NARRATOR, LF[w] && w.length > 1 && LF[w].startsWith('tên') ? cap(w) : w);
  for (const s of LS) { add(NARRATOR, s.en); heroes(s.en); }
  for (const l of Object.values(LESSONS)) add(NARRATOR, l[2]);
  add(NARRATOR, LTEST[2]);
}
