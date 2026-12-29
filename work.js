// Cư dân đi đường, nghề nghiệp, đơn hàng và nâng cấp công trình. Dùng chung quy ước hội thoại với story.js.

const bye2 = (say, vi) => ({ say, vi, icon: 'hand', to: 'end' });

// ---------- Cư dân ----------
const RESIDENTS = {
  tom: { title: 'Tom', npc: 'tom', kid: true, voice: 'am_liam', bg: 'street', bye: 'See you later!', byeVi: 'Hẹn gặp lại!', talks: [
    { nodes: {
      start: { npc: "Hey! I'm Tom. I like my bike. What do you like?", vi: 'Này! Mình là Tom. Mình thích xe đạp. Bạn thích gì?', ask: [
        { say: 'I like my kite.', vi: 'Mình thích con diều.', icon: 'kite', to: 'cool' }, { say: 'I like my ball.', vi: 'Mình thích quả bóng.', icon: 'ball', to: 'cool' }, { say: 'I like books.', vi: 'Mình thích sách.', icon: 'book', to: 'cool' } ] },
      cool: { npc: 'Cool! Where are you going?', vi: 'Hay quá! Bạn đang đi đâu?', ask: [
        { say: "I'm going to school.", vi: 'Mình đi học.', icon: 'book', to: 'go' }, { say: "I'm going to the park.", vi: 'Mình đi công viên.', icon: 'ball', to: 'go' } ] },
      go: { npc: 'Have fun!', vi: 'Đi vui nhé!', ask: [ bye2('Thanks, Tom! Bye!', 'Cảm ơn Tom! Tạm biệt!') ] } } },
    { nodes: {
      start: { npc: 'Hi! I am hungry. What is your favorite food?', vi: 'Chào! Mình đói quá. Món bạn thích nhất là gì?', ask: [
        { say: 'My favorite food is cake.', vi: 'Món mình thích nhất là bánh kem.', icon: 'cake', to: 'yum' }, { say: 'My favorite food is fish.', vi: 'Món mình thích nhất là cá.', icon: 'fish', to: 'yum' } ] },
      yum: { npc: 'Yum! I like bananas. Where can I buy a banana?', vi: 'Ngon! Mình thích chuối. Mua chuối ở đâu nhỉ?', ask: [
        { say: 'At the supermarket.', vi: 'Ở siêu thị.', icon: 'banana', to: 'ok' }, { say: 'At the school.', vi: 'Ở trường học.', icon: 'book', wrong: 'No, not at school! Try again.', wvi: 'Không phải ở trường! Thử lại nhé.' } ] },
      ok: { npc: 'Right! Thank you!', vi: 'Đúng rồi! Cảm ơn bạn!', ask: [ bye2("You're welcome! Bye!", 'Không có gì! Tạm biệt!') ] } } } ] },

  mia: { title: 'Mia', npc: 'mia', kid: true, voice: 'af_sky', bg: 'street', bye: 'Bye bye!', byeVi: 'Tạm biệt!', talks: [
    { nodes: {
      start: { npc: "Hello! I'm Mia. I am six. This is my dress. What color is it?", vi: 'Xin chào! Mình là Mia. Mình sáu tuổi. Đây là váy của mình. Nó màu gì?', ask: [
        { say: 'It is yellow.', vi: 'Nó màu vàng.', icon: 'c#e9bb52', to: 'yes' }, { say: 'It is green.', vi: 'Nó màu xanh lá.', icon: 'c#86a873', wrong: 'Look at my dress again!', wvi: 'Nhìn váy mình lại nhé!' }, { say: 'It is red.', vi: 'Nó màu đỏ.', icon: 'c#d9705f', wrong: 'Look at my dress again!', wvi: 'Nhìn váy mình lại nhé!' } ] },
      yes: { npc: 'Yes, yellow! Yellow is my favorite color.', vi: 'Đúng, màu vàng! Mình thích màu vàng nhất.', ask: [
        bye2('Your dress is pretty!', 'Váy của bạn đẹp quá!'), bye2('I like yellow, too!', 'Mình cũng thích màu vàng!') ] } } },
    { nodes: {
      start: { npc: 'I am sad. I can not find my dog!', vi: 'Mình buồn quá. Mình không tìm thấy chó!', ask: [
        { say: 'I can help you!', vi: 'Mình giúp bạn!', icon: 'yes', to: 'find' }, { say: "Don't be sad!", vi: 'Đừng buồn nhé!', icon: 'happy', to: 'find' } ] },
      find: { npc: 'Thank you! Can you see my dog?', vi: 'Cảm ơn! Bạn có thấy chó của mình không?', ask: [
        { say: 'Yes! Here is your dog.', vi: 'Có! Chó của bạn đây.', icon: 'puppy', to: 'joy' }, { say: 'Here is a fish.', vi: 'Con cá đây.', icon: 'fish', wrong: 'Ha ha! That is a fish!', wvi: 'Ha ha! Đó là con cá mà!' } ] },
      joy: { npc: 'My dog! I am so happy! Thank you!', vi: 'Chó của mình! Mình vui quá! Cảm ơn bạn!', ask: [ bye2("You're welcome, Mia!", 'Không có gì, Mia!') ] } } } ] },

  sue: { title: 'Mrs. Hill', npc: 'sue', voice: 'af_sarah', bg: 'street', bye: 'Have a good day!', byeVi: 'Chúc một ngày tốt lành!', talks: [
    { nodes: {
      start: { npc: 'Good morning! I have a basket. Guess what is in it!', vi: 'Chào buổi sáng! Cô có cái giỏ. Đoán xem trong giỏ có gì!', ask: [
        { say: 'Is it an apple?', vi: 'Có phải quả táo không ạ?', icon: 'apple', to: 'yes' }, { say: 'Is it bread?', vi: 'Có phải bánh mì không ạ?', icon: 'bread', to: 'yes' }, { say: 'Is it a bike?', vi: 'Có phải xe đạp không ạ?', icon: 'bike', wrong: 'Ha ha! A bike is too big!', wvi: 'Ha ha! Xe đạp to quá!' } ] },
      yes: { npc: 'Yes, it is! You are smart. Do you help your mom?', vi: 'Đúng rồi! Cháu thông minh quá. Cháu có giúp mẹ không?', ask: [
        bye2('Yes, I do! Every day.', 'Dạ có! Mỗi ngày ạ.'), bye2('Yes! I help my mom and dad.', 'Dạ có! Cháu giúp ba mẹ.') ] } } },
    { nodes: {
      start: { npc: 'Hello, dear! How many people are in your family?', vi: 'Chào cháu! Nhà cháu có mấy người?', ask: [
        { say: 'Three people.', vi: 'Ba người ạ.', icon: 'n3', to: 'fam' }, { say: 'Four people.', vi: 'Bốn người ạ.', icon: 'n4', to: 'fam' }, { say: 'Five people.', vi: 'Năm người ạ.', icon: 'n5', to: 'fam' } ] },
      fam: { npc: 'How nice! Who do you love?', vi: 'Hay quá! Cháu yêu ai?', ask: [
        bye2('I love my mom!', 'Cháu yêu mẹ!'), bye2('I love my dad!', 'Cháu yêu ba!'), bye2('I love my family!', 'Cháu yêu gia đình!') ] } } } ] },

  joe: { title: 'Grandpa Joe', npc: 'joe', voice: 'bm_george', bg: 'street', bye: 'Goodbye, my friend!', byeVi: 'Tạm biệt cháu!', talks: [
    { nodes: {
      start: { npc: 'Hello, child! I am old. I am seventy! And you?', vi: 'Chào cháu! Ông già rồi. Ông bảy mươi tuổi! Còn cháu?', ask: [
        { say: 'I am six.', vi: 'Cháu sáu tuổi.', icon: 'n6', to: 'young' }, { say: 'I am seven.', vi: 'Cháu bảy tuổi.', icon: 'n7', to: 'young' }, { say: 'I am eight.', vi: 'Cháu tám tuổi.', icon: 'n8', to: 'young' } ] },
      young: { npc: 'You are young! Can you help me cross the street?', vi: 'Cháu còn nhỏ! Cháu giúp ông qua đường nhé?', ask: [
        { say: 'Yes, I can! Take my hand.', vi: 'Dạ được! Ông nắm tay cháu.', icon: 'hand', to: 'kind' } ] },
      kind: { npc: 'You are very kind!', vi: 'Cháu tốt bụng quá!', ask: [ bye2("You're welcome, Grandpa Joe!", 'Không có gì ạ, ông Joe!') ] } } },
    { nodes: {
      start: { npc: "It's a sunny day. What can you do on a sunny day?", vi: 'Hôm nay trời nắng. Trời nắng cháu làm được gì?', ask: [
        { say: 'I can fly a kite.', vi: 'Cháu thả diều được.', icon: 'kite', to: 'nice' }, { say: 'I can ride a bike.', vi: 'Cháu đạp xe được.', icon: 'bike', to: 'nice' }, { say: 'I can sleep!', vi: 'Cháu ngủ được!', icon: 'sleepy', to: 'zzz' } ] },
      zzz: { npc: 'Ha ha! I like to sleep, too!', vi: 'Ha ha! Ông cũng thích ngủ!', ask: [ bye2('Good night, Grandpa Joe!', 'Chúc ông Joe ngủ ngon!') ] },
      nice: { npc: 'Wonderful! Have fun in the sun!', vi: 'Tuyệt vời! Đi chơi nắng vui nhé!', ask: [ bye2('Thank you! Goodbye!', 'Cháu cảm ơn! Tạm biệt ông!') ] } } } ] },

  dan: { title: 'Officer Dan', npc: 'dan', voice: 'am_onyx', bg: 'street', bye: 'Stay safe!', byeVi: 'Giữ an toàn nhé!', talks: [
    { nodes: {
      start: { npc: 'I am a policeman. The light is red! What do we do?', vi: 'Chú là cảnh sát. Đèn đỏ rồi! Mình làm gì?', ask: [
        { say: 'We stop!', vi: 'Mình dừng lại!', icon: 'c#d9705f', to: 'green' }, { say: 'We go!', vi: 'Mình đi!', icon: 'c#86a873', wrong: 'No, no! Red means stop.', wvi: 'Không! Đèn đỏ là dừng lại.' } ] },
      green: { npc: 'Good! Now it is green. What do we do?', vi: 'Tốt! Bây giờ đèn xanh. Mình làm gì?', ask: [
        { say: 'We go!', vi: 'Mình đi!', icon: 'c#86a873', to: 'done' }, { say: 'We stop!', vi: 'Mình dừng lại!', icon: 'c#d9705f', wrong: 'Green means go!', wvi: 'Đèn xanh là đi!' } ] },
      done: { npc: 'Excellent! You are safe.', vi: 'Xuất sắc! Cháu an toàn rồi.', ask: [ bye2('Thank you, Officer Dan!', 'Cảm ơn chú Dan!') ] } } },
    { nodes: {
      start: { npc: 'Hi there! I help people. What do you want to be?', vi: 'Chào cháu! Chú giúp đỡ mọi người. Lớn lên cháu muốn làm gì?', ask: [
        { say: 'I want to be a doctor.', vi: 'Cháu muốn làm bác sĩ.', icon: 'doctor', to: 'great' }, { say: 'I want to be a teacher.', vi: 'Cháu muốn làm giáo viên.', icon: 'teacher', to: 'great' }, { say: 'I want to be a policeman.', vi: 'Cháu muốn làm cảnh sát.', icon: 'dan', to: 'great' } ] },
      great: { npc: 'That is a great job!', vi: 'Nghề đó tuyệt lắm!', ask: [ bye2('Thank you! Goodbye!', 'Cháu cảm ơn! Tạm biệt chú!') ] } } } ] },

  kate: { title: 'Kate', npc: 'kate', voice: 'af_kore', bg: 'street', bye: 'Bye! Be brave!', byeVi: 'Tạm biệt! Dũng cảm nhé!', talks: [
    { nodes: {
      start: { npc: "Hi! I'm Kate. I am a firefighter. What color is my hat?", vi: 'Chào! Cô là Kate. Cô là lính cứu hỏa. Mũ của cô màu gì?', ask: [
        { say: 'It is red.', vi: 'Nó màu đỏ.', icon: 'c#d9705f', to: 'yes' }, { say: 'It is blue.', vi: 'Nó màu xanh dương.', icon: 'c#6f9fc8', wrong: 'Look at my hat again!', wvi: 'Nhìn mũ của cô lại nhé!' } ] },
      yes: { npc: 'Yes, red! Is fire hot or cold?', vi: 'Đúng, màu đỏ! Lửa nóng hay lạnh?', ask: [
        { say: 'Fire is hot!', vi: 'Lửa nóng!', icon: 'c#e8935a', to: 'safe' }, { say: 'Fire is cold!', vi: 'Lửa lạnh!', icon: 'c#6f9fc8', wrong: 'No! Fire is very hot.', wvi: 'Không! Lửa nóng lắm.' } ] },
      safe: { npc: 'Right! Do not play with fire.', vi: 'Đúng! Đừng nghịch lửa nhé.', ask: [ bye2('OK, Kate! Goodbye!', 'Dạ, cô Kate! Tạm biệt!') ] } } },
    { nodes: {
      start: { npc: 'Hello! I am strong. I can run fast. What can you do?', vi: 'Xin chào! Cô khỏe lắm. Cô chạy nhanh. Cháu làm được gì?', ask: [
        { say: 'I can jump high!', vi: 'Cháu nhảy cao được!', icon: 'happy', to: 'wow', act: 'jump' }, { say: 'I can draw.', vi: 'Cháu vẽ được.', icon: 'crayons', to: 'wow' }, { say: 'I can count to ten.', vi: 'Cháu đếm đến mười được.', icon: 'yes', to: 'wow' } ] },
      wow: { npc: 'Wow! Good for you!', vi: 'Oa! Giỏi quá!', ask: [ bye2('Thank you, Kate!', 'Cảm ơn cô Kate!') ] } } } ] },

  sam: { title: 'Sam', npc: 'sam', voice: 'am_eric', bg: 'street', bye: 'See you tomorrow!', byeVi: 'Mai gặp lại!', talks: [
    { nodes: {
      start: { npc: 'Hello! I have a letter for you! What is your name?', vi: 'Xin chào! Chú có thư cho cháu! Cháu tên gì?', ask: [
        { say: 'My name is Ben.', vi: 'Cháu tên là Ben.', icon: 'boy', to: 'here', hero: 'boy' }, { say: 'My name is Anna.', vi: 'Cháu tên là Anna.', icon: 'girl', to: 'here', hero: 'girl' }, { say: 'A letter for me? Wow!', vi: 'Thư cho cháu ạ? Oa!', icon: 'happy', to: 'here' } ] },
      here: { npc: 'Here is your letter. It is from your friend!', vi: 'Thư của cháu đây. Thư của bạn cháu gửi!', ask: [ bye2('Thank you, Sam!', 'Cảm ơn chú Sam!') ] } } },
    { nodes: {
      start: { npc: 'Excuse me! Where is the school?', vi: 'Xin lỗi! Trường học ở đâu nhỉ?', ask: [
        { say: 'It is the yellow building.', vi: 'Đó là tòa nhà màu vàng.', icon: 'c#e9bb52', to: 'thx' }, { say: 'I can show you!', vi: 'Cháu chỉ cho chú!', icon: 'yes', to: 'thx' } ] },
      thx: { npc: 'I see it! Thank you for your help!', vi: 'Chú thấy rồi! Cảm ơn cháu đã giúp!', ask: [ bye2("You're welcome! Bye!", 'Không có gì ạ! Tạm biệt!') ] } } } ] },

  bill: { title: 'Farmer Bill', npc: 'bill', voice: 'bm_fable', bg: 'street', bye: 'Goodbye! Eat well!', byeVi: 'Tạm biệt! Ăn ngoan nhé!', talks: [
    { nodes: {
      start: { npc: 'Hello! I am a farmer. What do I have?', vi: 'Xin chào! Bác là nông dân. Bác có gì đây?', ask: [
        { say: 'You have a carrot.', vi: 'Bác có củ cà rốt.', icon: 'carrot', to: 'yes' }, { say: 'You have a banana.', vi: 'Bác có quả chuối.', icon: 'banana', wrong: 'No, it is orange and long!', wvi: 'Không, nó màu cam và dài!' } ] },
      yes: { npc: 'Yes! I have ten carrots at home. Do you like vegetables?', vi: 'Đúng! Bác có mười củ cà rốt ở nhà. Cháu có thích rau củ không?', ask: [
        bye2('Yes, I do! They are good.', 'Dạ có! Rau củ tốt lắm.'), bye2('A little!', 'Dạ một chút ạ!') ] } } },
    { nodes: {
      start: { npc: 'My hen has five eggs. I eat two eggs. How many eggs now?', vi: 'Gà của bác có năm quả trứng. Bác ăn hai quả. Còn mấy quả?', count: ['egg', 5], ask: [
        { say: 'Three eggs!', vi: 'Ba quả trứng!', icon: 'n3', to: 'yes' }, { say: 'Seven eggs!', vi: 'Bảy quả trứng!', icon: 'n7', wrong: 'Try again! Five, take away two.', wvi: 'Thử lại! Năm bớt hai.' }, { say: 'Two eggs!', vi: 'Hai quả trứng!', icon: 'n2', wrong: 'Try again! Five, take away two.', wvi: 'Thử lại! Năm bớt hai.' } ] },
      yes: { npc: 'Yes, three! You are good at math!', vi: 'Đúng, ba quả! Cháu giỏi toán quá!', ask: [ bye2('Thank you, Farmer Bill!', 'Cảm ơn bác Bill!') ] } } } ] },
};

// ---------- Hàng hoá: giá (xu), cách nói 1 cái / nhiều cái ----------
const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const NUM_VI = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín', 'mười', 'mười một', 'mười hai'];
const GOODS = {
  cake: [3, 'a cake', 'cakes', 'cái bánh kem'], cookie: [1, 'a cookie', 'cookies', 'cái bánh quy'], bread: [2, 'some bread', null, 'ổ bánh mì'],
  milk: [1, 'a glass of milk', 'glasses of milk', 'ly sữa'], juice: [2, 'a glass of juice', 'glasses of juice', 'ly nước ép'],
  apple: [1, 'an apple', 'apples', 'quả táo'], banana: [1, 'a banana', 'bananas', 'quả chuối'], orange: [2, 'an orange', 'oranges', 'quả cam'],
  egg: [1, 'an egg', 'eggs', 'quả trứng'], carrot: [1, 'a carrot', 'carrots', 'củ cà rốt'], fish: [3, 'a fish', 'fish', 'con cá'],
  ball: [1, 'a ball', 'balls', 'quả bóng'], kite: [2, 'a kite', 'kites', 'con diều'], bike: [5, 'a bike', 'bikes', 'chiếc xe đạp'], teddy: [3, 'a teddy bear', 'teddy bears', 'con gấu bông'],
  pizza: [3, 'a pizza', 'pizzas', 'cái pizza'], noodles: [2, 'some noodles', null, 'tô mì'], soup: [2, 'a bowl of soup', 'bowls of soup', 'tô súp'],
  chicken: [3, 'some chicken', null, 'phần thịt gà'], icecream: [1, 'an ice cream', 'ice creams', 'cây kem'], water: [1, 'a glass of water', 'glasses of water', 'ly nước'],
};
const some = (k, n) => (n === 1 ? GOODS[k][1] : `${NUM[n]} ${GOODS[k][2]}`);
const someVi = (k, n) => `${NUM_VI[n]} ${GOODS[k][3]}`;
// Đơn hàng: lv = cấp nghề tối thiểu, want = { món: số lượng }
const order = (lv, who, want, style = 0) => {
  const en = Object.entries(want).map(([k, n]) => some(k, n)).join(' and '), vi = Object.entries(want).map(([k, n]) => someVi(k, n)).join(' và ');
  return { lv, who, want, say: [`Hello! I want ${en}, please.`, `Hi! Can I have ${en}, please?`][style], vi: [`Xin chào! Cho tôi ${vi}.`, `Chào! Cho tôi xin ${vi} được không?`][style] };
};
const ask = (lv, who, say, vi, right, wrong, show) => ({ lv, who, say, vi, right, wrong, show });
const c = (icon, say, vi) => ({ icon, say, vi });

// ---------- Nghề nghiệp ----------
const RANK_AT = [0, 6, 15, 30]; // số khách đã phục vụ để lên cấp 1, 2, 3, 4
const UP_COST = [15, 30, 50, 100];
const JOBS = {
  bakery: { outfit: 'baker', shelf: ['cake', 'cookie', 'bread', 'milk', 'juice'],
    ranks: [['Helper', 'Phụ bếp'], ['Baker', 'Thợ làm bánh'], ['Head Baker', 'Bếp trưởng'], ['Bakery Boss', 'Chủ tiệm bánh']],
    ups: [['oven', 'oven', 'lò nướng'], ['bigcake', 'big cake', 'bánh kem lớn'], ['table', 'table', 'bàn ghế'], ['b_bakery', 'big bakery', 'tiệm bánh lớn']],
    orders: [order(1, 'tom', { cake: 1 }), order(1, 'mia', { cookie: 1 }, 1), order(1, 'joe', { bread: 1 }), order(1, 'sue', { milk: 1 }, 1), order(1, 'dan', { juice: 1 }),
      order(2, 'mia', { cookie: 3 }), order(2, 'kate', { cake: 2 }, 1), order(2, 'sam', { milk: 2 }), order(2, 'bill', { cookie: 2 }, 1), order(2, 'tom', { juice: 2 }),
      order(3, 'sue', { bread: 1, milk: 1 }, 1), order(3, 'dan', { cake: 1, juice: 1 }), order(3, 'joe', { cookie: 2, milk: 1 }), order(3, 'kate', { bread: 1, cake: 2 }), order(3, 'sam', { cookie: 4, juice: 1 }, 1)] },
  market: { outfit: 'shopkeeper', shelf: ['apple', 'banana', 'orange', 'egg', 'carrot', 'fish'],
    ranks: [['Helper', 'Phụ bán hàng'], ['Shopkeeper', 'Người bán hàng'], ['Manager', 'Quản lý'], ['Market Boss', 'Chủ siêu thị']],
    ups: [['cart', 'shopping cart', 'xe đẩy hàng'], ['fridge', 'fridge', 'tủ lạnh'], ['flowers', 'flowers', 'quầy hoa'], ['b_market', 'big supermarket', 'siêu thị lớn']],
    orders: [order(1, 'tom', { banana: 1 }), order(1, 'mia', { apple: 1 }, 1), order(1, 'sue', { fish: 1 }), order(1, 'joe', { orange: 1 }, 1), order(1, 'bill', { egg: 1 }),
      order(2, 'sue', { apple: 3 }), order(2, 'dan', { egg: 4 }, 1), order(2, 'kate', { banana: 2 }), order(2, 'sam', { carrot: 5 }), order(2, 'joe', { fish: 2 }, 1),
      order(3, 'tom', { apple: 2, banana: 1 }), order(3, 'sue', { egg: 3, carrot: 2 }, 1), order(3, 'mia', { orange: 2, apple: 1 }), order(3, 'kate', { fish: 1, carrot: 3 }), order(3, 'dan', { banana: 2, orange: 1 }, 1)] },
  park: { outfit: 'toyseller', shelf: ['ball', 'kite', 'teddy', 'bike'],
    ranks: [['Helper', 'Phụ bán đồ chơi'], ['Toy Seller', 'Người bán đồ chơi'], ['Toy Master', 'Bậc thầy đồ chơi'], ['Park Boss', 'Chủ công viên']],
    ups: [['fountain', 'fountain', 'đài phun nước'], ['swing', 'swing', 'xích đu'], ['balloon', 'hot-air balloon', 'khinh khí cầu'], ['b_park', 'big wheel', 'vòng đu quay']],
    orders: [order(1, 'tom', { ball: 1 }), order(1, 'mia', { teddy: 1 }, 1), order(1, 'joe', { kite: 1 }), order(1, 'sue', { bike: 1 }, 1),
      order(2, 'mia', { ball: 2 }), order(2, 'sam', { kite: 3 }, 1), order(2, 'dan', { teddy: 2 }), order(2, 'kate', { ball: 4 }), order(2, 'bill', { bike: 2 }, 1),
      order(3, 'tom', { ball: 1, kite: 1 }), order(3, 'sue', { teddy: 1, bike: 1 }, 1), order(3, 'mia', { teddy: 2, ball: 3 }), order(3, 'joe', { kite: 2, teddy: 1 })] },
  school: { outfit: 'teacher',
    ranks: [['Helper', 'Trợ giảng'], ['Teacher', 'Giáo viên'], ['Head Teacher', 'Giáo viên trưởng'], ['Principal', 'Hiệu trưởng']],
    ups: [['globe', 'globe', 'quả địa cầu'], ['piano', 'piano', 'đàn piano'], ['fishtank', 'fish tank', 'bể cá'], ['b_school', 'big school', 'trường học lớn']],
    thanks: ['Thank you, teacher!', 'Con cảm ơn thầy cô!'], retry: ['Are you sure, teacher?', 'Có chắc không ạ?'],
    orders: [
      ask(1, 'tom', 'Teacher, what is this?', 'Thầy cô ơi, đây là gì?', c('pencil', "It's a pencil.", 'Đó là bút chì.'), [c('ruler', "It's a ruler.", 'Đó là cây thước.'), c('book', "It's a book.", 'Đó là quyển sách.')], ['pencil', 1]),
      ask(1, 'mia', 'Teacher, what color is it?', 'Thầy cô ơi, nó màu gì?', c('c#d9705f', 'It is red.', 'Nó màu đỏ.'), [c('c#6f9fc8', 'It is blue.', 'Nó màu xanh dương.'), c('c#e9bb52', 'It is yellow.', 'Nó màu vàng.')], ['apple', 1]),
      ask(1, 'tom', 'How many balls, teacher?', 'Có mấy quả bóng, thầy cô ơi?', c('n2', 'Two balls.', 'Hai quả bóng.'), [c('n3', 'Three balls.', 'Ba quả bóng.'), c('n5', 'Five balls.', 'Năm quả bóng.')], ['ball', 2]),
      ask(1, 'mia', 'Teacher, what is this?', 'Thầy cô ơi, đây là gì?', c('bike', "It's a bike.", 'Đó là xe đạp.'), [c('kite', "It's a kite.", 'Đó là con diều.'), c('ball', "It's a ball.", 'Đó là quả bóng.')], ['bike', 1]),
      ask(2, 'tom', 'What is two and three?', 'Hai cộng ba bằng mấy?', c('n5', 'It is five.', 'Bằng năm.'), [c('n4', 'It is four.', 'Bằng bốn.'), c('n6', 'It is six.', 'Bằng sáu.')]),
      ask(2, 'mia', 'Can a fish swim?', 'Con cá biết bơi không?', c('yes', 'Yes, it can.', 'Có, nó biết.'), [c('no', "No, it can't.", 'Không, nó không biết.')], ['fish', 1]),
      ask(2, 'tom', 'Can a dog fly?', 'Con chó biết bay không?', c('no', "No, it can't.", 'Không, nó không biết.'), [c('yes', 'Yes, it can.', 'Có, nó biết.')], ['puppy', 1]),
      ask(2, 'mia', 'How many eggs, teacher?', 'Có mấy quả trứng, thầy cô ơi?', c('n6', 'Six eggs.', 'Sáu quả trứng.'), [c('n5', 'Five eggs.', 'Năm quả trứng.'), c('n7', 'Seven eggs.', 'Bảy quả trứng.')], ['egg', 6]),
      ask(3, 'tom', 'What is ten take away three?', 'Mười trừ ba bằng mấy?', c('n7', 'It is seven.', 'Bằng bảy.'), [c('n6', 'It is six.', 'Bằng sáu.'), c('n8', 'It is eight.', 'Bằng tám.')]),
      ask(3, 'mia', 'Which one is a fruit?', 'Cái nào là trái cây?', c('banana', 'The banana is a fruit.', 'Chuối là trái cây.'), [c('fish', 'The fish is a fruit.', 'Cá là trái cây.'), c('bread', 'The bread is a fruit.', 'Bánh mì là trái cây.')]),
      ask(3, 'tom', 'What do we use to draw?', 'Mình dùng gì để vẽ?', c('crayons', 'We use crayons.', 'Mình dùng bút màu.'), [c('milk', 'We use milk.', 'Mình dùng sữa.'), c('ball', 'We use a ball.', 'Mình dùng quả bóng.')])] },
  clinic: { outfit: 'doctor',
    ranks: [['Helper', 'Phụ tá'], ['Doctor', 'Bác sĩ'], ['Head Doctor', 'Bác sĩ trưởng'], ['Hospital Boss', 'Giám đốc bệnh viện']],
    ups: [['scale', 'scale', 'cân sức khỏe'], ['teddy', 'teddy bear', 'gấu bông'], ['plant', 'plant', 'chậu cây'], ['b_clinic', 'big hospital', 'bệnh viện lớn']],
    thanks: ['Thank you, doctor! I feel better!', 'Cảm ơn bác sĩ! Tôi thấy đỡ rồi!'], retry: ['Hmm, I still feel bad.', 'Hừm, tôi vẫn thấy khó chịu.'],
    orders: [
      ask(1, 'tom', 'Doctor, I cut my hand!', 'Bác sĩ ơi, cháu bị đứt tay!', c('bandage', 'Here is a bandage.', 'Băng cá nhân đây.'), [c('cake', 'Here is a cake.', 'Bánh kem đây.'), c('ball', 'Here is a ball.', 'Quả bóng đây.')], ['hand', 1]),
      ask(1, 'mia', 'Doctor, I am very tired.', 'Bác sĩ ơi, cháu mệt quá.', c('sleepy', 'You need to sleep.', 'Cháu cần ngủ.'), [c('bike', 'You need to ride a bike.', 'Cháu cần đạp xe.'), c('ball', 'You need to play ball.', 'Cháu cần chơi bóng.')]),
      ask(1, 'joe', 'Doctor, I am thirsty.', 'Bác sĩ ơi, ông khát.', c('milk', 'Drink some milk.', 'Hãy uống sữa.'), [c('bread', 'Eat some bread.', 'Hãy ăn bánh mì.'), c('book', 'Read a book.', 'Hãy đọc sách.')]),
      ask(1, 'dan', 'Doctor, my tooth hurts!', 'Bác sĩ ơi, răng tôi đau!', c('tooth', 'Brush your teeth.', 'Hãy đánh răng.'), [c('cookie', 'Eat a cookie.', 'Hãy ăn bánh quy.'), c('cake', 'Eat a cake.', 'Hãy ăn bánh kem.')], ['tooth', 1]),
      ask(2, 'kate', 'My hands are dirty. What do I do?', 'Tay tôi bẩn. Tôi phải làm gì?', c('hand', 'Wash your hands.', 'Hãy rửa tay.'), [c('bread', 'Eat some bread.', 'Hãy ăn bánh mì.'), c('sleepy', 'Go to sleep.', 'Hãy đi ngủ.')]),
      ask(2, 'sam', 'I am hungry. What is good for me?', 'Tôi đói. Ăn gì thì tốt?', c('apple', 'An apple is good for you.', 'Táo tốt cho bạn.'), [c('ball', 'A ball is good for you.', 'Quả bóng tốt cho bạn.'), c('pencil', 'A pencil is good for you.', 'Bút chì tốt cho bạn.')]),
      ask(2, 'mia', 'I am sad, doctor.', 'Cháu buồn, bác sĩ ơi.', c('puppy', 'Play with a dog!', 'Chơi với chó nhé!'), [c('ruler', 'Eat a ruler!', 'Ăn cây thước nhé!'), c('tooth', 'Look at a tooth!', 'Nhìn cái răng nhé!')]),
      ask(2, 'bill', 'How many teeth can you see?', 'Bác sĩ thấy mấy cái răng?', c('n4', 'I can see four.', 'Tôi thấy bốn cái.'), [c('n3', 'I can see three.', 'Tôi thấy ba cái.'), c('n6', 'I can see six.', 'Tôi thấy sáu cái.')], ['tooth', 4]),
      ask(3, 'tom', 'I eat ten cookies every day. Is it good?', 'Mỗi ngày cháu ăn mười cái bánh quy. Có tốt không?', c('no', 'No! Eat fruit and vegetables.', 'Không! Hãy ăn trái cây và rau.'), [c('yes', 'Yes! Eat twenty cookies.', 'Có! Ăn hai mươi cái đi.')], ['cookie', 6]),
      ask(3, 'sue', 'My son can not sleep. What can he drink?', 'Con trai tôi không ngủ được. Cháu uống gì được?', c('milk', 'He can drink warm milk.', 'Cháu có thể uống sữa ấm.'), [c('fish', 'He can drink a fish.', 'Cháu có thể uống con cá.'), c('ball', 'He can drink a ball.', 'Cháu có thể uống quả bóng.')]),
      ask(3, 'joe', 'When do I brush my teeth?', 'Khi nào ông phải đánh răng?', c('tooth', 'In the morning and at night.', 'Buổi sáng và buổi tối.'), [c('cake', 'Only on my birthday.', 'Chỉ vào ngày sinh nhật.')])] },
  restaurant: { outfit: 'waiter', shelf: ['pizza', 'noodles', 'soup', 'chicken', 'icecream', 'water'],
    ranks: [['Helper', 'Phụ bàn'], ['Waiter', 'Phục vụ bàn'], ['Head Waiter', 'Trưởng nhóm phục vụ'], ['Restaurant Boss', 'Chủ nhà hàng']],
    ups: [['pizzaoven', 'pizza oven', 'lò nướng pizza'], ['icecart', 'ice cream cart', 'xe kem'], ['partytable', 'party table', 'bàn tiệc'], ['b_restaurant', 'big restaurant', 'nhà hàng lớn']],
    orders: [order(1, 'tom', { pizza: 1 }), order(1, 'mia', { icecream: 1 }, 1), order(1, 'joe', { soup: 1 }), order(1, 'sue', { noodles: 1 }, 1), order(1, 'dan', { chicken: 1 }), order(1, 'bill', { water: 1 }, 1),
      order(2, 'mia', { icecream: 3 }), order(2, 'kate', { pizza: 2 }, 1), order(2, 'sam', { water: 2 }), order(2, 'joe', { soup: 2 }, 1), order(2, 'tom', { icecream: 2 }),
      order(3, 'sue', { noodles: 1, water: 1 }, 1), order(3, 'dan', { chicken: 1, soup: 1 }), order(3, 'tom', { pizza: 1, icecream: 2 }), order(3, 'kate', { pizza: 2, water: 2 }, 1), order(3, 'bill', { chicken: 1, water: 3 })] },
  zoo: { outfit: 'keeper',
    ranks: [['Helper', 'Phụ chăm thú'], ['Zookeeper', 'Người chăm thú'], ['Head Zookeeper', 'Trưởng nhóm chăm thú'], ['Zoo Boss', 'Giám đốc sở thú']],
    ups: [['birdhouse', 'bird house', 'nhà chim'], ['treehouse', 'tree house', 'nhà trên cây'], ['train', 'zoo train', 'tàu tham quan'], ['b_zoo', 'big zoo gate', 'cổng sở thú lớn']],
    thanks: ['Thank you, zookeeper!', 'Cảm ơn người chăm thú!'], retry: ['Really? Look again, please.', 'Thật không? Xem lại giúp nhé.'],
    orders: [
      ask(1, 'tom', 'Excuse me, what animal is this?', 'Cho hỏi, đây là con gì?', c('elephant', "It's an elephant.", 'Đó là con voi.'), [c('tiger', "It's a tiger.", 'Đó là con hổ.'), c('penguin', "It's a penguin.", 'Đó là chim cánh cụt.')], ['elephant', 1]),
      ask(1, 'mia', 'How many penguins can you see?', 'Bạn thấy mấy con chim cánh cụt?', c('n3', 'Three penguins.', 'Ba con chim cánh cụt.'), [c('n2', 'Two penguins.', 'Hai con chim cánh cụt.'), c('n4', 'Four penguins.', 'Bốn con chim cánh cụt.')], ['penguin', 3]),
      ask(1, 'joe', 'What color is the parrot?', 'Con vẹt màu gì?', c('c#86a873', 'The parrot is green.', 'Con vẹt màu xanh lá.'), [c('c#6f9fc8', 'The parrot is blue.', 'Con vẹt màu xanh dương.'), c('c#d9705f', 'The parrot is red.', 'Con vẹt màu đỏ.')], ['parrot', 1]),
      ask(1, 'sue', 'What animal is this?', 'Đây là con gì?', c('lion', "It's a lion.", 'Đó là sư tử.'), [c('zebra', "It's a zebra.", 'Đó là ngựa vằn.'), c('snake', "It's a snake.", 'Đó là con rắn.')], ['lion', 1]),
      ask(2, 'mia', 'What do monkeys eat?', 'Con khỉ ăn gì?', c('banana', 'Monkeys eat bananas.', 'Con khỉ ăn chuối.'), [c('ball', 'Monkeys eat balls.', 'Con khỉ ăn quả bóng.'), c('pencil', 'Monkeys eat pencils.', 'Con khỉ ăn bút chì.')], ['monkey', 1]),
      ask(2, 'tom', 'Can a penguin swim?', 'Chim cánh cụt biết bơi không?', c('yes', 'Yes, it can.', 'Có, nó biết.'), [c('no', "No, it can't.", 'Không, nó không biết.')], ['penguin', 1]),
      ask(2, 'dan', 'Can an elephant fly?', 'Con voi biết bay không?', c('no', "No, it can't.", 'Không, nó không biết.'), [c('yes', 'Yes, it can.', 'Có, nó biết.')], ['elephant', 1]),
      ask(2, 'kate', 'Which animal has a long neck?', 'Con vật nào có cổ dài?', c('giraffe', 'The giraffe has a long neck.', 'Hươu cao cổ có cổ dài.'), [c('monkey', 'The monkey has a long neck.', 'Con khỉ có cổ dài.'), c('lion', 'The lion has a long neck.', 'Sư tử có cổ dài.')]),
      ask(3, 'sam', 'Can I touch the crocodile?', 'Tôi chạm vào cá sấu được không?', c('no', 'No! It has big teeth.', 'Không! Nó có răng to lắm.'), [c('yes', 'Yes! It is a toy.', 'Được! Nó là đồ chơi.')], ['crocodile', 1]),
      ask(3, 'bill', 'Which animal is black and white?', 'Con vật nào màu đen và trắng?', c('zebra', 'The zebra is black and white.', 'Ngựa vằn màu đen và trắng.'), [c('tiger', 'The tiger is black and white.', 'Con hổ màu đen và trắng.'), c('parrot', 'The parrot is black and white.', 'Con vẹt màu đen và trắng.')]),
      ask(3, 'tom', 'Which animal has no legs?', 'Con vật nào không có chân?', c('snake', 'The snake has no legs.', 'Con rắn không có chân.'), [c('zebra', 'The zebra has no legs.', 'Ngựa vằn không có chân.'), c('elephant', 'The elephant has no legs.', 'Con voi không có chân.')])] },
};
const SELL = { // câu dùng chung khi bán hàng
  give: ['Here you are!', 'Của bạn đây!'], bad: ["Sorry, that's not right.", 'Xin lỗi, chưa đúng rồi.'], much: ['Thank you! How much is it?', 'Cảm ơn! Bao nhiêu tiền?'],
  badPrice: ['Hmm, count again, please.', 'Hừm, đếm lại giúp tôi nhé.'], pay: ['Here is the money. Thank you!', 'Tiền đây. Cảm ơn!'],
};
const price = (n) => [`It is ${NUM[n]} ${n === 1 ? 'coin' : 'coins'}.`, `${NUM_VI[n][0].toUpperCase() + NUM_VI[n].slice(1)} xu ạ.`];
const FAREWELL = [["You're welcome!", 'Không có gì ạ!', 'happy'], ['Have a nice day!', 'Chúc một ngày vui!', 'hand']];
const rankLine = (r) => `You are a ${r} now!`;
const SHIFT = ['Time to work!', 'Good work today!'];

// ---------- Danh sách mọi câu cần thu ----------
function allLines() {
  const out = new Map();
  const add = (v, t) => out.set(voiceFile(v, t), { voice: v, text: t });
  const heroes = (t, only) => { for (const x of wordsOf(t)) add(COACH, x); for (const [k, h] of Object.entries(HEROES)) if (!only || only === k) add(h.voice, t); };
  for (const p of [...Object.values(PLACES), ...Object.values(RESIDENTS)]) {
    add(NARRATOR, p.title); add(p.voice, p.bye);
    for (const t of p.talks) for (const n of Object.values(t.nodes)) {
      add(p.voice, n.npc);
      for (const a of n.ask) { heroes(a.say, a.hero); if (a.wrong) add(p.voice, a.wrong); }
    }
  }
  for (const j of Object.values(JOBS)) {
    for (const r of j.ranks) add(NARRATOR, rankLine(r[0]));
    for (const u of j.ups) add(NARRATOR, u[1]);
    for (const o of j.orders) {
      const v = RESIDENTS[o.who].voice; add(v, o.say);
      if (o.want) { for (const k of ['bad', 'much', 'badPrice', 'pay']) add(v, SELL[k][0]); }
      else { add(v, j.thanks[0]); add(v, j.retry[0]); for (const a of [o.right, ...o.wrong]) heroes(a.say); }
    }
  }
  heroes(SELL.give[0]); FAREWELL.forEach((f) => heroes(f[0]));
  for (let n = 1; n <= 12; n++) heroes(price(n)[0]);
  for (const w of Object.values(WORDS)) add(NARRATOR, w);
  for (const h of Object.values(HEROES)) add(h.voice, h.hello);
  for (const p of [...PRAISE, ...SHIFT, ...REPEAT, GUIDE]) add(NARRATOR, p);
  lessonLines(add, heroes);
  return [...out].map(([file, l]) => ({ file, ...l }));
}
if (typeof module !== 'undefined') module.exports = { PLACES, RESIDENTS, JOBS, GOODS, allLines, LS, LW };
