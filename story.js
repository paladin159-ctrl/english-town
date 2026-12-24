// Kịch bản hội thoại. Sửa / thêm câu ở đây rồi chạy: node tools/tts/make-voices.mjs
//
// Mỗi địa điểm (PLACES) có một NPC và nhiều cuộc hội thoại (talks). Mỗi lần bé ghé sẽ sang cuộc kế tiếp.
// Một nút hội thoại:  { npc: 'câu NPC nói', vi: 'nghĩa', ask: [ lựa chọn... ] }
// Một lựa chọn:       { say, vi, icon, to }  -> đi tới nút `to` ('end' = kết thúc, được sao)
//   wrong: 'câu NPC'  -> chưa đúng: NPC nhắc nhẹ nhàng (wvi = nghĩa), bé được chọn lại
// {name} không dùng: mọi câu đều được thu giọng sẵn.

const BYE = { say: 'Thank you! Goodbye!', vi: 'Cảm ơn! Tạm biệt!', icon: 'hand', to: 'end' };

const PLACES = {
  bakery: {
    title: 'Bakery', vi: 'Tiệm bánh', npc: 'baker', voice: 'am_michael', bye: 'Goodbye! Have a nice day!', byeVi: 'Tạm biệt! Chúc một ngày vui!',
    talks: [
      { word: 'cake', nodes: {
        start: { npc: 'Hello! Welcome to my bakery!', vi: 'Xin chào! Chào mừng đến tiệm bánh!', ask: [
          { say: 'Hello! How are you?', vi: 'Xin chào! Bác khỏe không?', icon: 'hand', to: 'fine' },
          { say: 'Hi! I am hungry.', vi: 'Chào bác! Cháu đói bụng.', icon: 'sad', to: 'want' } ] },
        fine: { npc: "I'm fine, thank you! What do you want?", vi: 'Bác khỏe, cảm ơn cháu! Cháu muốn gì?', ask: [
          { say: 'I want a cake, please.', vi: 'Cho cháu một cái bánh kem ạ.', icon: 'cake', to: 'cake' },
          { say: 'I want bread, please.', vi: 'Cho cháu bánh mì ạ.', icon: 'bread', to: 'bread' },
          { say: 'I want a cookie, please.', vi: 'Cho cháu một cái bánh quy ạ.', icon: 'cookie', to: 'cookie' } ] },
        want: { npc: 'Oh! What do you want?', vi: 'Ồ! Cháu muốn gì?', ask: [
          { say: 'I want a cake, please.', vi: 'Cho cháu một cái bánh kem ạ.', icon: 'cake', to: 'cake' },
          { say: 'I want bread, please.', vi: 'Cho cháu bánh mì ạ.', icon: 'bread', to: 'bread' },
          { say: 'I want a cookie, please.', vi: 'Cho cháu một cái bánh quy ạ.', icon: 'cookie', to: 'cookie' } ] },
        cake: { npc: 'Here is your cake!', vi: 'Bánh kem của cháu đây!', give: 'cake', ask: [
          { say: 'Yummy! I like cake.', vi: 'Ngon quá! Cháu thích bánh kem.', icon: 'happy', to: 'bye' }, BYE ] },
        bread: { npc: 'Here is your bread!', vi: 'Bánh mì của cháu đây!', give: 'bread', ask: [
          { say: 'Yummy! I like bread.', vi: 'Ngon quá! Cháu thích bánh mì.', icon: 'happy', to: 'bye' }, BYE ] },
        cookie: { npc: 'Here is your cookie!', vi: 'Bánh quy của cháu đây!', give: 'cookie', ask: [
          { say: 'Yummy! I like cookies.', vi: 'Ngon quá! Cháu thích bánh quy.', icon: 'happy', to: 'bye' }, BYE ] },
        bye: { npc: 'I am happy you like it!', vi: 'Bác vui vì cháu thích!', ask: [ BYE ] },
      } },
      { word: 'milk', nodes: {
        start: { npc: 'Good morning! Are you thirsty?', vi: 'Chào buổi sáng! Cháu có khát không?', ask: [
          { say: 'Yes, I am.', vi: 'Dạ có ạ.', icon: 'yes', to: 'drink' },
          { say: "No, I'm not. I am hungry.", vi: 'Dạ không. Cháu đói ạ.', icon: 'no', to: 'food' } ] },
        drink: { npc: 'Do you want milk or juice?', vi: 'Cháu muốn sữa hay nước ép?', ask: [
          { say: 'Milk, please.', vi: 'Cho cháu sữa ạ.', icon: 'milk', to: 'milk' },
          { say: 'Juice, please.', vi: 'Cho cháu nước ép ạ.', icon: 'juice', to: 'juice' } ] },
        food: { npc: 'I have two cookies for you. How many cookies?', vi: 'Bác có hai cái bánh quy cho cháu. Có mấy cái bánh?', count: ['cookie', 2], ask: [
          { say: 'Two cookies!', vi: 'Hai cái bánh quy!', icon: 'cookie', to: 'two' },
          { say: 'Five cookies!', vi: 'Năm cái bánh quy!', icon: 'cookie', wrong: "Let's count! One, two.", wvi: 'Mình cùng đếm nhé! Một, hai.' } ] },
        two: { npc: 'Yes! Two cookies. Well done!', vi: 'Đúng rồi! Hai cái bánh quy. Giỏi lắm!', give: 'cookie', ask: [ BYE ] },
        milk: { npc: 'Here you are. The milk is cold!', vi: 'Của cháu đây. Sữa mát lắm!', give: 'milk', ask: [
          { say: 'I like cold milk.', vi: 'Cháu thích sữa mát.', icon: 'happy', to: 'bye' }, BYE ] },
        juice: { npc: 'Here you are. It is orange juice!', vi: 'Của cháu đây. Nước cam đấy!', give: 'juice', ask: [
          { say: 'I like orange juice.', vi: 'Cháu thích nước cam.', icon: 'happy', to: 'bye' }, BYE ] },
        bye: { npc: 'Great! See you again!', vi: 'Tuyệt! Hẹn gặp lại cháu!', ask: [ BYE ] },
      } },
      { word: 'bread', nodes: {
        start: { npc: 'Hello! Can you help me? Where is the bread?', vi: 'Xin chào! Giúp bác nhé? Bánh mì đâu nhỉ?', ask: [
          { say: 'This is the bread.', vi: 'Đây là bánh mì.', icon: 'bread', to: 'ok' },
          { say: 'This is the cake.', vi: 'Đây là bánh kem.', icon: 'cake', wrong: 'That is a cake. Try again!', wvi: 'Đó là bánh kem. Thử lại nhé!' },
          { say: 'This is the milk.', vi: 'Đây là sữa.', icon: 'milk', wrong: 'That is milk. Try again!', wvi: 'Đó là sữa. Thử lại nhé!' } ] },
        ok: { npc: 'Thank you! Do you like bread?', vi: 'Cảm ơn cháu! Cháu có thích bánh mì không?', ask: [
          { say: 'Yes, I do.', vi: 'Dạ có ạ.', icon: 'yes', to: 'gift' },
          { say: "No, I don't. I like cake.", vi: 'Dạ không. Cháu thích bánh kem.', icon: 'cake', to: 'cake' } ] },
        gift: { npc: 'This bread is for you!', vi: 'Bánh mì này tặng cháu!', give: 'bread', ask: [ BYE ] },
        cake: { npc: 'This cake is for you!', vi: 'Bánh kem này tặng cháu!', give: 'cake', ask: [ BYE ] },
      } },
    ],
  },

  park: {
    title: 'Park', vi: 'Công viên', npc: 'friend', voice: 'af_nicole', pet: 'puppy', bye: 'Bye bye! See you!', byeVi: 'Tạm biệt! Hẹn gặp lại!',
    talks: [
      { word: 'friend', nodes: {
        start: { npc: "Hi! My name is Lily. What's your name?", vi: 'Chào! Mình tên là Lily. Bạn tên gì?', ask: [
          { say: 'My name is Ben.', vi: 'Mình tên là Ben.', icon: 'boy', to: 'nice', hero: 'boy' },
          { say: 'My name is Anna.', vi: 'Mình tên là Anna.', icon: 'girl', to: 'nice', hero: 'girl' },
          { say: 'Hi, Lily! Nice to meet you.', vi: 'Chào Lily! Rất vui được gặp bạn.', icon: 'hand', to: 'nice' } ] },
        nice: { npc: 'Nice to meet you! How old are you?', vi: 'Rất vui được gặp bạn! Bạn mấy tuổi?', ask: [
          { say: 'I am six.', vi: 'Mình sáu tuổi.', icon: 'n6', to: 'play' },
          { say: 'I am seven.', vi: 'Mình bảy tuổi.', icon: 'n7', to: 'play' },
          { say: 'I am eight.', vi: 'Mình tám tuổi.', icon: 'n8', to: 'play' } ] },
        play: { npc: 'Cool! I am seven. Do you want to play?', vi: 'Hay quá! Mình bảy tuổi. Bạn muốn chơi không?', ask: [
          { say: "Yes! Let's play with the ball.", vi: 'Có! Mình chơi bóng nhé.', icon: 'ball', to: 'ball' },
          { say: "Yes! Let's fly a kite.", vi: 'Có! Mình thả diều nhé.', icon: 'kite', to: 'kite' } ] },
        ball: { npc: 'Catch the ball! This is fun!', vi: 'Bắt bóng nào! Vui quá!', give: 'ball', ask: [ { ...BYE, say: 'You are my friend! Goodbye!', vi: 'Bạn là bạn của mình! Tạm biệt!' } ] },
        kite: { npc: 'Look! The kite can fly!', vi: 'Nhìn kìa! Con diều bay được!', give: 'kite', ask: [ { ...BYE, say: 'You are my friend! Goodbye!', vi: 'Bạn là bạn của mình! Tạm biệt!' } ] },
      } },
      { word: 'dog', nodes: {
        start: { npc: 'Hello! Look, what is it?', vi: 'Chào bạn! Nhìn này, con gì đây?', ask: [
          { say: "It's a dog.", vi: 'Đó là con chó.', icon: 'puppy', to: 'dog' },
          { say: "It's a fish.", vi: 'Đó là con cá.', icon: 'fish', wrong: 'No, it is not a fish. Try again!', wvi: 'Không phải con cá. Thử lại nhé!' } ] },
        dog: { npc: 'Yes! This is my dog, Coco. What color is my dog?', vi: 'Đúng rồi! Đây là chó của mình, Coco. Chó của mình màu gì?', ask: [
          { say: 'It is brown.', vi: 'Nó màu nâu.', icon: 'c#a9743f', to: 'brown' },
          { say: 'It is blue.', vi: 'Nó màu xanh dương.', icon: 'c#6f9fc8', wrong: 'Look again! What color?', wvi: 'Nhìn lại nhé! Màu gì?' },
          { say: 'It is green.', vi: 'Nó màu xanh lá.', icon: 'c#86a873', wrong: 'Look again! What color?', wvi: 'Nhìn lại nhé! Màu gì?' } ] },
        brown: { npc: 'Yes, brown! Coco can run and jump. Can you jump?', vi: 'Đúng, màu nâu! Coco biết chạy và nhảy. Bạn nhảy được không?', ask: [
          { say: 'Yes, I can! Look!', vi: 'Mình nhảy được! Nhìn này!', icon: 'yes', to: 'jump', act: 'jump' },
          { say: 'I can run!', vi: 'Mình biết chạy!', icon: 'happy', to: 'jump', act: 'jump' } ] },
        jump: { npc: 'Wow! You are great! Coco likes you!', vi: 'Oa! Bạn giỏi quá! Coco thích bạn!', give: 'puppy', ask: [
          { ...BYE, say: 'I like Coco! Goodbye!', vi: 'Mình thích Coco! Tạm biệt!' } ] },
      } },
      { word: 'bike', nodes: {
        start: { npc: "Hi! It's sunny today! How are you?", vi: 'Chào bạn! Hôm nay trời nắng! Bạn khỏe không?', ask: [
          { say: 'I am happy!', vi: 'Mình vui lắm!', icon: 'happy', to: 'toy' },
          { say: 'I am tired.', vi: 'Mình mệt.', icon: 'sleepy', to: 'rest' } ] },
        rest: { npc: "Let's sit down. Do you want some juice?", vi: 'Mình ngồi nghỉ nhé. Bạn uống nước ép không?', ask: [
          { say: 'Yes, please!', vi: 'Có, cho mình xin!', icon: 'juice', to: 'juice' },
          { say: 'No, thank you.', vi: 'Không, cảm ơn bạn.', icon: 'no', to: 'toy' } ] },
        juice: { npc: 'Here you are. Are you happy now?', vi: 'Của bạn đây. Bây giờ bạn vui chưa?', give: 'juice', ask: [
          { say: 'Yes, I am happy!', vi: 'Có, mình vui rồi!', icon: 'happy', to: 'toy' } ] },
        toy: { npc: 'I have a bike. What toy do you have?', vi: 'Mình có xe đạp. Bạn có đồ chơi gì?', ask: [
          { say: 'I have a ball.', vi: 'Mình có quả bóng.', icon: 'ball', to: 'share' },
          { say: 'I have a kite.', vi: 'Mình có con diều.', icon: 'kite', to: 'share' },
          { say: 'I have a bike, too.', vi: 'Mình cũng có xe đạp.', icon: 'bike', to: 'share' } ] },
        share: { npc: "Great! Let's play together!", vi: 'Tuyệt! Mình cùng chơi nhé!', give: 'bike', ask: [
          { ...BYE, say: 'That was fun! Goodbye!', vi: 'Vui quá! Tạm biệt!' } ] },
      } },
    ],
  },

  school: {
    title: 'School', vi: 'Trường học', npc: 'teacher', voice: 'af_heart', bye: 'Goodbye! See you tomorrow!', byeVi: 'Tạm biệt! Mai gặp lại!',
    talks: [
      { word: 'book', nodes: {
        start: { npc: 'Good morning! How are you today?', vi: 'Chào buổi sáng! Hôm nay em khỏe không?', ask: [
          { say: 'Good morning, teacher!', vi: 'Chào buổi sáng cô ạ!', icon: 'hand', to: 'what' },
          { say: "I'm fine, thank you.", vi: 'Em khỏe, cảm ơn cô.', icon: 'happy', to: 'what' } ] },
        what: { npc: 'What is this?', vi: 'Đây là cái gì?', count: ['book', 1], ask: [
          { say: "It's a book.", vi: 'Đó là quyển sách.', icon: 'book', to: 'book' },
          { say: "It's a pencil.", vi: 'Đó là cây bút chì.', icon: 'pencil', wrong: 'Not a pencil. Look again!', wvi: 'Không phải bút chì. Nhìn lại nhé!' },
          { say: "It's a ruler.", vi: 'Đó là cây thước.', icon: 'ruler', wrong: 'Not a ruler. Look again!', wvi: 'Không phải thước. Nhìn lại nhé!' } ] },
        book: { npc: 'Very good! What color is the book?', vi: 'Giỏi lắm! Quyển sách màu gì?', count: ['book', 1], ask: [
          { say: 'It is blue.', vi: 'Nó màu xanh dương.', icon: 'c#6f9fc8', to: 'done' },
          { say: 'It is red.', vi: 'Nó màu đỏ.', icon: 'c#d9705f', wrong: 'Not red. Try again!', wvi: 'Không phải màu đỏ. Thử lại nhé!' },
          { say: 'It is yellow.', vi: 'Nó màu vàng.', icon: 'c#e9bb52', wrong: 'Not yellow. Try again!', wvi: 'Không phải màu vàng. Thử lại nhé!' } ] },
        done: { npc: 'Excellent! This book is for you!', vi: 'Xuất sắc! Quyển sách này tặng em!', give: 'book', ask: [ BYE ] },
      } },
      { word: 'pencil', nodes: {
        start: { npc: "Hello! Let's count the pencils! How many?", vi: 'Xin chào! Mình cùng đếm bút chì! Có mấy cây?', count: ['pencil', 3], ask: [
          { say: 'Three pencils.', vi: 'Ba cây bút chì.', icon: 'n3', to: 'three' },
          { say: 'Two pencils.', vi: 'Hai cây bút chì.', icon: 'n2', wrong: "Let's count again! One, two, three.", wvi: 'Đếm lại nhé! Một, hai, ba.' },
          { say: 'Four pencils.', vi: 'Bốn cây bút chì.', icon: 'n4', wrong: "Let's count again! One, two, three.", wvi: 'Đếm lại nhé! Một, hai, ba.' } ] },
        three: { npc: 'Yes, three! Do you have a pencil?', vi: 'Đúng, ba cây! Em có bút chì không?', ask: [
          { say: 'Yes, I do.', vi: 'Dạ có ạ.', icon: 'yes', to: 'draw' },
          { say: "No, I don't.", vi: 'Dạ không ạ.', icon: 'no', to: 'give' } ] },
        give: { npc: "It's OK. Here is a pencil!", vi: 'Không sao. Bút chì đây!', give: 'pencil', ask: [
          { say: 'Thank you, teacher!', vi: 'Em cảm ơn cô!', icon: 'happy', to: 'draw' } ] },
        draw: { npc: 'What do you want to draw?', vi: 'Em muốn vẽ gì?', ask: [
          { say: 'I want to draw a dog.', vi: 'Em muốn vẽ con chó.', icon: 'puppy', to: 'done' },
          { say: 'I want to draw a kite.', vi: 'Em muốn vẽ con diều.', icon: 'kite', to: 'done' },
          { say: 'I want to draw a fish.', vi: 'Em muốn vẽ con cá.', icon: 'fish', to: 'done' } ] },
        done: { npc: 'Beautiful! Here are some crayons!', vi: 'Đẹp quá! Tặng em hộp bút màu!', give: 'crayons', ask: [ BYE ] },
      } },
      { word: 'ruler', nodes: {
        start: { npc: 'Hello! What is in your school bag?', vi: 'Xin chào! Trong cặp em có gì?', ask: [
          { say: 'I have a ruler.', vi: 'Em có cây thước.', icon: 'ruler', to: 'like' },
          { say: 'I have a book.', vi: 'Em có quyển sách.', icon: 'book', to: 'like' },
          { say: 'I have crayons.', vi: 'Em có bút màu.', icon: 'crayons', to: 'like' } ] },
        like: { npc: 'Good! Do you like school?', vi: 'Tốt lắm! Em có thích đi học không?', ask: [
          { say: 'Yes, I like school!', vi: 'Dạ, em thích đi học!', icon: 'happy', to: 'long' },
          { say: 'I like my friends!', vi: 'Em thích các bạn của em!', icon: 'friend', to: 'long' } ] },
        long: { npc: 'Me too! Now, find the ruler!', vi: 'Cô cũng vậy! Bây giờ, tìm cây thước nào!', ask: [
          { say: 'This is the pencil.', vi: 'Đây là bút chì.', icon: 'pencil', wrong: 'That is a pencil. Try again!', wvi: 'Đó là bút chì. Thử lại nhé!' },
          { say: 'This is the ruler.', vi: 'Đây là cây thước.', icon: 'ruler', to: 'done' },
          { say: 'This is the book.', vi: 'Đây là quyển sách.', icon: 'book', wrong: 'That is a book. Try again!', wvi: 'Đó là quyển sách. Thử lại nhé!' } ] },
        done: { npc: 'Well done! You are a good student!', vi: 'Giỏi lắm! Em là học sinh ngoan!', give: 'ruler', ask: [ BYE ] },
      } },
    ],
  },

  market: {
    title: 'Supermarket', vi: 'Siêu thị', npc: 'shopkeeper', voice: 'bf_emma', bye: 'Bye bye, dear! Come again!', byeVi: 'Tạm biệt cháu! Lại đến nhé!',
    talks: [
      { word: 'apple', nodes: {
        start: { npc: 'Hello, dear! Can I help you?', vi: 'Chào cháu! Bà giúp gì được cho cháu?', ask: [
          { say: 'I want an apple, please.', vi: 'Cho cháu một quả táo ạ.', icon: 'apple', to: 'apple' },
          { say: 'I want a banana, please.', vi: 'Cho cháu một quả chuối ạ.', icon: 'banana', to: 'banana' },
          { say: 'I want an orange, please.', vi: 'Cho cháu một quả cam ạ.', icon: 'orange', to: 'orange' } ] },
        apple: { npc: 'Here is a red apple!', vi: 'Quả táo đỏ đây!', give: 'apple', ask: [
          { say: 'How much is it?', vi: 'Bao nhiêu tiền ạ?', icon: 'coin', to: 'price' } ] },
        banana: { npc: 'Here is a yellow banana!', vi: 'Quả chuối vàng đây!', give: 'banana', ask: [
          { say: 'How much is it?', vi: 'Bao nhiêu tiền ạ?', icon: 'coin', to: 'price' } ] },
        orange: { npc: 'Here is a big orange!', vi: 'Quả cam to đây!', give: 'orange', ask: [
          { say: 'How much is it?', vi: 'Bao nhiêu tiền ạ?', icon: 'coin', to: 'price' } ] },
        price: { npc: 'It is two coins, please.', vi: 'Hai đồng xu cháu nhé.', count: ['coin', 2], ask: [
          { say: 'Here are two coins.', vi: 'Hai đồng xu đây ạ.', icon: 'n2', to: 'paid' },
          { say: 'Here are five coins.', vi: 'Năm đồng xu đây ạ.', icon: 'n5', wrong: 'That is too many! Two coins, please.', wvi: 'Nhiều quá! Hai đồng xu thôi cháu.' } ] },
        paid: { npc: 'Thank you very much!', vi: 'Cảm ơn cháu nhiều!', ask: [
          { say: "You're welcome! Goodbye!", vi: 'Không có gì ạ! Tạm biệt bà!', icon: 'hand', to: 'end' } ] },
      } },
      { word: 'egg', nodes: {
        start: { npc: 'Good afternoon! What do you need today?', vi: 'Chào buổi chiều! Hôm nay cháu cần gì?', ask: [
          { say: 'I need some eggs.', vi: 'Cháu cần vài quả trứng.', icon: 'egg', to: 'egg' },
          { say: 'I need a fish.', vi: 'Cháu cần một con cá.', icon: 'fish', to: 'fish' } ] },
        egg: { npc: 'Look at the eggs. How many eggs?', vi: 'Nhìn trứng này. Có mấy quả trứng?', count: ['egg', 4], ask: [
          { say: 'Four eggs.', vi: 'Bốn quả trứng.', icon: 'n4', to: 'right' },
          { say: 'Three eggs.', vi: 'Ba quả trứng.', icon: 'n3', wrong: 'Count with me! One, two, three, four.', wvi: 'Đếm cùng bà! Một, hai, ba, bốn.' },
          { say: 'Six eggs.', vi: 'Sáu quả trứng.', icon: 'n6', wrong: 'Count with me! One, two, three, four.', wvi: 'Đếm cùng bà! Một, hai, ba, bốn.' } ] },
        right: { npc: 'Yes! Four eggs for you.', vi: 'Đúng rồi! Bốn quả trứng cho cháu.', give: 'egg', ask: [ BYE ] },
        fish: { npc: 'This fish is blue. Is it big or small?', vi: 'Con cá này màu xanh. Nó to hay nhỏ?', count: ['fish', 1], ask: [
          { say: 'It is big!', vi: 'Nó to ạ!', icon: 'yes', to: 'fishok' },
          { say: 'It is small!', vi: 'Nó nhỏ ạ!', icon: 'fish', to: 'fishok' } ] },
        fishok: { npc: 'I think so, too! Here is your fish.', vi: 'Bà cũng nghĩ vậy! Cá của cháu đây.', give: 'fish', ask: [ BYE ] },
      } },
      { word: 'carrot', nodes: {
        start: { npc: 'Hello! Do you like carrots?', vi: 'Xin chào! Cháu có thích cà rốt không?', ask: [
          { say: 'Yes, I do. They are yummy!', vi: 'Dạ có. Cà rốt ngon lắm!', icon: 'yes', to: 'color' },
          { say: "No, I don't. I like bananas.", vi: 'Dạ không. Cháu thích chuối.', icon: 'banana', to: 'color' } ] },
        color: { npc: 'I see! What color is a carrot?', vi: 'Bà hiểu rồi! Cà rốt màu gì?', count: ['carrot', 1], ask: [
          { say: 'It is purple.', vi: 'Nó màu tím.', icon: 'c#a58bc0', wrong: 'Not purple. Try again!', wvi: 'Không phải màu tím. Thử lại nhé!' },
          { say: 'It is orange.', vi: 'Nó màu cam.', icon: 'c#e8935a', to: 'ok' },
          { say: 'It is blue.', vi: 'Nó màu xanh dương.', icon: 'c#6f9fc8', wrong: 'Not blue. Try again!', wvi: 'Không phải màu xanh. Thử lại nhé!' } ] },
        ok: { npc: 'You are so smart! Carrots are good for you.', vi: 'Cháu thông minh quá! Cà rốt tốt cho cháu lắm.', give: 'carrot', ask: [ BYE ] },
      } },
    ],
  },

  clinic: {
    title: 'Doctor', vi: 'Bác sĩ', npc: 'doctor', voice: 'am_fenrir', bye: 'Goodbye! Stay healthy!', byeVi: 'Tạm biệt! Giữ sức khỏe nhé!',
    talks: [
      { word: 'hand', nodes: {
        start: { npc: 'Hello! I am a doctor. How do you feel?', vi: 'Xin chào! Chú là bác sĩ. Cháu thấy thế nào?', ask: [
          { say: 'I feel sick.', vi: 'Cháu thấy ốm.', icon: 'sad', to: 'where' },
          { say: 'I feel tired.', vi: 'Cháu thấy mệt.', icon: 'sleepy', to: 'sleep' },
          { say: 'I feel good!', vi: 'Cháu thấy khỏe!', icon: 'happy', to: 'good' } ] },
        where: { npc: 'Oh no! Where does it hurt?', vi: 'Ôi! Cháu đau ở đâu?', ask: [
          { say: 'My hand hurts.', vi: 'Tay cháu đau.', icon: 'hand', to: 'hand' },
          { say: 'My tooth hurts.', vi: 'Răng cháu đau.', icon: 'tooth', to: 'tooth' } ] },
        hand: { npc: 'Show me your hand. Here is a bandage!', vi: 'Đưa tay chú xem. Băng cá nhân đây!', give: 'bandage', ask: [
          { say: 'I feel better now!', vi: 'Cháu thấy đỡ rồi!', icon: 'happy', to: 'good' } ] },
        tooth: { npc: 'Open your mouth, please. Brush your teeth every day!', vi: 'Cháu há miệng ra nào. Nhớ đánh răng mỗi ngày!', give: 'tooth', ask: [
          { say: 'OK! I can brush my teeth.', vi: 'Dạ! Cháu biết đánh răng.', icon: 'tooth', to: 'good' } ] },
        sleep: { npc: 'You need to sleep. Go to bed early!', vi: 'Cháu cần ngủ. Đi ngủ sớm nhé!', ask: [
          { say: 'OK, doctor!', vi: 'Dạ, thưa bác sĩ!', icon: 'yes', to: 'good' } ] },
        good: { npc: 'Very good! Here is an apple for you.', vi: 'Tốt lắm! Tặng cháu một quả táo.', give: 'apple', ask: [ BYE ] },
      } },
      { word: 'tooth', nodes: {
        start: { npc: "Hi there! Let's play a game. Touch your nose!", vi: 'Chào cháu! Mình chơi nhé. Chạm vào mũi nào!', ask: [
          { say: 'This is my nose!', vi: 'Đây là mũi của cháu!', icon: 'happy', to: 'hands' },
          { say: 'This is my hand!', vi: 'Đây là tay của cháu!', icon: 'hand', wrong: 'That is your hand. Find your nose!', wvi: 'Đó là tay. Tìm mũi nào!' } ] },
        hands: { npc: 'Great! How many hands do you have?', vi: 'Tuyệt! Cháu có mấy bàn tay?', ask: [
          { say: 'I have two hands.', vi: 'Cháu có hai bàn tay.', icon: 'n2', to: 'wash' },
          { say: 'I have four hands.', vi: 'Cháu có bốn bàn tay.', icon: 'n4', wrong: 'Ha ha! Look at your hands. One, two!', wvi: 'Ha ha! Nhìn tay cháu xem. Một, hai!' } ] },
        wash: { npc: 'Yes, two hands! Are your hands clean?', vi: 'Đúng, hai bàn tay! Tay cháu sạch không?', ask: [
          { say: 'Yes! My hands are clean.', vi: 'Dạ! Tay cháu sạch.', icon: 'yes', to: 'done' },
          { say: 'No! I can wash my hands.', vi: 'Dạ chưa! Cháu sẽ rửa tay.', icon: 'hand', to: 'done' } ] },
        done: { npc: 'Super! You are healthy and strong!', vi: 'Tuyệt vời! Cháu khỏe mạnh lắm!', give: 'tooth', ask: [ BYE ] },
      } },
      { word: 'milk', nodes: {
        start: { npc: 'Hello again! What do you eat for breakfast?', vi: 'Chào cháu! Bữa sáng cháu ăn gì?', ask: [
          { say: 'I eat bread and eggs.', vi: 'Cháu ăn bánh mì và trứng.', icon: 'egg', to: 'drink' },
          { say: 'I eat a banana.', vi: 'Cháu ăn chuối.', icon: 'banana', to: 'drink' },
          { say: 'I eat cake!', vi: 'Cháu ăn bánh kem!', icon: 'cake', to: 'cake' } ] },
        cake: { npc: 'Ha ha! Cake is for parties. Eat fruit, too!', vi: 'Ha ha! Bánh kem để dành cho tiệc. Ăn cả trái cây nhé!', ask: [
          { say: 'OK! I like apples.', vi: 'Dạ! Cháu thích táo.', icon: 'apple', to: 'drink' } ] },
        drink: { npc: 'Good! Milk makes you strong. Do you drink milk?', vi: 'Tốt! Sữa giúp cháu khỏe. Cháu có uống sữa không?', ask: [
          { say: 'Yes, I do.', vi: 'Dạ có ạ.', icon: 'milk', to: 'done' },
          { say: 'Yes, every day!', vi: 'Dạ, mỗi ngày!', icon: 'yes', to: 'done' } ] },
        done: { npc: 'Wonderful! Here is some milk.', vi: 'Tuyệt vời! Sữa cho cháu đây.', give: 'milk', ask: [ BYE ] },
      } },
    ],
  },

  zoo: {
    title: 'Zoo', vi: 'Sở thú', npc: 'keeper', voice: 'af_alloy', bye: 'Goodbye! The animals like you!', byeVi: 'Tạm biệt! Các con vật thích cháu lắm!',
    talks: [
      { word: 'lion', nodes: {
        start: { npc: 'Welcome to the zoo! What do you want to see?', vi: 'Chào mừng đến sở thú! Cháu muốn xem con gì?', ask: [
          { say: 'I want to see the lion.', vi: 'Cháu muốn xem sư tử.', icon: 'lion', to: 'lion' },
          { say: 'I want to see the elephant.', vi: 'Cháu muốn xem con voi.', icon: 'elephant', to: 'elephant' },
          { say: 'I want to see the giraffe.', vi: 'Cháu muốn xem hươu cao cổ.', icon: 'giraffe', to: 'giraffe' } ] },
        lion: { npc: 'Here is the lion! What can a lion do?', vi: 'Sư tử đây! Sư tử biết làm gì?', count: ['lion', 1], ask: [
          { say: 'It can run fast.', vi: 'Nó chạy nhanh được.', icon: 'lion', to: 'lionok' },
          { say: 'It can fly.', vi: 'Nó bay được.', icon: 'parrot', wrong: 'No, a lion can not fly! Try again.', wvi: 'Không, sư tử không biết bay! Thử lại nhé.' } ] },
        lionok: { npc: 'Yes! This lion sticker is for you!', vi: 'Đúng rồi! Tặng cháu hình dán sư tử!', give: 'lion', ask: [ BYE ] },
        elephant: { npc: 'Here is the elephant! Is it big or small?', vi: 'Con voi đây! Nó to hay nhỏ?', count: ['elephant', 1], ask: [
          { say: 'It is very big!', vi: 'Nó to lắm!', icon: 'elephant', to: 'elephantok' },
          { say: 'It is very small!', vi: 'Nó nhỏ lắm!', icon: 'egg', wrong: 'Look again! It is very big.', wvi: 'Nhìn lại nhé! Nó to lắm.' } ] },
        elephantok: { npc: 'Yes! This elephant sticker is for you!', vi: 'Đúng rồi! Tặng cháu hình dán con voi!', give: 'elephant', ask: [ BYE ] },
        giraffe: { npc: 'Here is the giraffe! Look at its neck!', vi: 'Hươu cao cổ đây! Nhìn cổ nó kìa!', count: ['giraffe', 1], ask: [
          { say: 'It has a long neck.', vi: 'Nó có cái cổ dài.', icon: 'giraffe', to: 'giraffeok' },
          { say: 'It has a short neck.', vi: 'Nó có cái cổ ngắn.', icon: 'penguin', wrong: 'Not short! Look again.', wvi: 'Không ngắn đâu! Nhìn lại nhé.' } ] },
        giraffeok: { npc: 'Yes! This giraffe sticker is for you!', vi: 'Đúng rồi! Tặng cháu hình dán hươu cao cổ!', give: 'giraffe', ask: [ BYE ] },
      } },
      { word: 'monkey', nodes: {
        start: { npc: 'Hello! The monkey is hungry. What does it eat?', vi: 'Xin chào! Con khỉ đói rồi. Nó ăn gì nhỉ?', count: ['monkey', 1], ask: [
          { say: 'It eats bananas.', vi: 'Nó ăn chuối.', icon: 'banana', to: 'monkey' },
          { say: 'It eats books.', vi: 'Nó ăn sách.', icon: 'book', wrong: 'Ha ha! Not books! Try again.', wvi: 'Ha ha! Không phải sách! Thử lại nhé.' } ] },
        monkey: { npc: 'Yes! The monkey is happy! The penguin is hungry, too.', vi: 'Đúng rồi! Con khỉ vui lắm! Chim cánh cụt cũng đói.', give: 'monkey', ask: [
          { say: 'The penguin eats fish.', vi: 'Chim cánh cụt ăn cá.', icon: 'fish', to: 'penguin' },
          { say: 'The penguin eats cake.', vi: 'Chim cánh cụt ăn bánh kem.', icon: 'cake', wrong: 'No cake for penguins! Try again.', wvi: 'Chim cánh cụt không ăn bánh kem! Thử lại nhé.' } ] },
        penguin: { npc: 'Well done! Penguins love fish!', vi: 'Giỏi lắm! Chim cánh cụt rất thích cá!', give: 'penguin', ask: [
          { say: 'Can I see the tiger?', vi: 'Cháu xem con hổ được không ạ?', icon: 'tiger', to: 'tiger' },
          { say: 'Can I see the crocodile?', vi: 'Cháu xem cá sấu được không ạ?', icon: 'crocodile', to: 'crocodile' } ] },
        tiger: { npc: 'Yes, you can! The tiger is orange and black.', vi: 'Được chứ! Con hổ màu cam và đen.', give: 'tiger', ask: [
          { ...BYE, say: 'Wow! It is strong! Goodbye!', vi: 'Oa! Nó khỏe quá! Tạm biệt!' } ] },
        crocodile: { npc: 'Yes, you can! Look at its big teeth!', vi: 'Được chứ! Nhìn răng to của nó kìa!', give: 'crocodile', ask: [
          { ...BYE, say: 'Wow! I will not touch it! Goodbye!', vi: 'Oa! Cháu sẽ không chạm vào nó! Tạm biệt!' } ] },
      } },
      { word: 'zebra', nodes: {
        start: { npc: "Let's play! It is black and white. What is it?", vi: 'Mình chơi đố nhé! Nó màu đen và trắng. Con gì đây?', ask: [
          { say: "It's a zebra.", vi: 'Đó là ngựa vằn.', icon: 'zebra', to: 'zebra' },
          { say: "It's a lion.", vi: 'Đó là sư tử.', icon: 'lion', wrong: 'A lion is yellow! Try again.', wvi: 'Sư tử màu vàng! Thử lại nhé.' },
          { say: "It's a monkey.", vi: 'Đó là con khỉ.', icon: 'monkey', wrong: 'A monkey is brown! Try again.', wvi: 'Con khỉ màu nâu! Thử lại nhé.' } ] },
        zebra: { npc: 'Yes, a zebra! Next, it is green and it can fly.', vi: 'Đúng, ngựa vằn! Tiếp nhé, nó màu xanh lá và biết bay.', give: 'zebra', ask: [
          { say: "It's a parrot.", vi: 'Đó là con vẹt.', icon: 'parrot', to: 'parrot' },
          { say: "It's a crocodile.", vi: 'Đó là cá sấu.', icon: 'crocodile', wrong: 'A crocodile can not fly! Try again.', wvi: 'Cá sấu không biết bay! Thử lại nhé.' } ] },
        parrot: { npc: 'Yes, a parrot! Now, it is long and it has no legs.', vi: 'Đúng, con vẹt! Bây giờ, nó dài và không có chân.', give: 'parrot', ask: [
          { say: "It's a snake.", vi: 'Đó là con rắn.', icon: 'snake', to: 'snake' },
          { say: "It's a giraffe.", vi: 'Đó là hươu cao cổ.', icon: 'giraffe', wrong: 'A giraffe has four legs! Try again.', wvi: 'Hươu cao cổ có bốn chân! Thử lại nhé.' } ] },
        snake: { npc: 'Excellent! You know all the animals!', vi: 'Xuất sắc! Cháu biết hết các con vật!', give: 'snake', ask: [
          { ...BYE, say: 'I love animals! Goodbye!', vi: 'Cháu yêu động vật! Tạm biệt!' } ] },
      } },
    ],
  },

  restaurant: {
    title: 'Restaurant', vi: 'Nhà hàng', npc: 'waiter', voice: 'am_puck', bye: 'Thank you! Please come again!', byeVi: 'Cảm ơn cháu! Lại đến nhé!',
    talks: [
      { word: 'pizza', nodes: {
        start: { npc: 'Welcome to my restaurant! How many people?', vi: 'Chào mừng đến nhà hàng! Có mấy người?', ask: [
          { say: 'A table for two, please.', vi: 'Cho cháu bàn hai người ạ.', icon: 'n2', to: 'menu' },
          { say: 'A table for four, please.', vi: 'Cho cháu bàn bốn người ạ.', icon: 'n4', to: 'menu' } ] },
        menu: { npc: 'Sit down, please! What would you like to eat?', vi: 'Mời cháu ngồi! Cháu muốn ăn gì?', ask: [
          { say: 'I would like pizza, please.', vi: 'Cho cháu pizza ạ.', icon: 'pizza', to: 'pizza' },
          { say: 'I would like noodles, please.', vi: 'Cho cháu mì ạ.', icon: 'noodles', to: 'noodles' },
          { say: 'I would like chicken, please.', vi: 'Cho cháu thịt gà ạ.', icon: 'chicken', to: 'chicken' } ] },
        pizza: { npc: 'Here is your pizza! Be careful, it is hot!', vi: 'Pizza của cháu đây! Cẩn thận, nóng đấy!', give: 'pizza', ask: [
          { say: 'It is yummy!', vi: 'Ngon quá!', icon: 'happy', to: 'drink' },
          { say: 'Thank you! I love pizza.', vi: 'Cảm ơn chú! Cháu rất thích pizza.', icon: 'pizza', to: 'drink' } ] },
        noodles: { npc: 'Here are your noodles! Can you use chopsticks?', vi: 'Mì của cháu đây! Cháu biết dùng đũa không?', give: 'noodles', ask: [
          { say: 'Yes, I can!', vi: 'Dạ biết ạ!', icon: 'yes', to: 'drink' },
          { say: "No, I can't. A spoon, please.", vi: 'Dạ không ạ. Cho cháu cái thìa.', icon: 'no', to: 'drink' } ] },
        chicken: { npc: 'Here is your chicken! Is it good?', vi: 'Thịt gà của cháu đây! Có ngon không?', give: 'chicken', ask: [
          { say: 'Yes! It is very good.', vi: 'Dạ! Ngon lắm ạ.', icon: 'happy', to: 'drink' } ] },
        drink: { npc: 'What would you like to drink?', vi: 'Cháu muốn uống gì?', ask: [
          { say: 'Water, please.', vi: 'Cho cháu nước lọc ạ.', icon: 'water', to: 'water' },
          { say: 'Orange juice, please.', vi: 'Cho cháu nước cam ạ.', icon: 'juice', to: 'juice' } ] },
        water: { npc: 'Here is a glass of water.', vi: 'Ly nước của cháu đây.', give: 'water', ask: [ BYE ] },
        juice: { npc: 'Here is your orange juice.', vi: 'Nước cam của cháu đây.', give: 'juice', ask: [ BYE ] },
      } },
      { word: 'soup', nodes: {
        start: { npc: 'Hello! We have soup and salad today. Do you like soup?', vi: 'Xin chào! Hôm nay có súp và rau trộn. Cháu thích súp không?', ask: [
          { say: 'Yes, I do. I like soup.', vi: 'Dạ có. Cháu thích súp.', icon: 'soup', to: 'soup' },
          { say: "No, I don't. I like salad.", vi: 'Dạ không. Cháu thích rau trộn.', icon: 'salad', to: 'salad' } ] },
        soup: { npc: 'Here is your soup! Is it hot or cold?', vi: 'Súp của cháu đây! Nó nóng hay lạnh?', give: 'soup', ask: [
          { say: 'The soup is hot!', vi: 'Súp nóng ạ!', icon: 'c#e8935a', to: 'more' },
          { say: 'The soup is cold!', vi: 'Súp lạnh ạ!', icon: 'c#6f9fc8', wrong: 'Be careful! The soup is very hot.', wvi: 'Cẩn thận! Súp nóng lắm.' } ] },
        salad: { npc: 'Here is your salad! What color is it?', vi: 'Rau trộn của cháu đây! Nó màu gì?', give: 'salad', ask: [
          { say: 'It is green and red.', vi: 'Nó màu xanh lá và đỏ.', icon: 'c#86a873', to: 'more' },
          { say: 'It is blue and black.', vi: 'Nó màu xanh dương và đen.', icon: 'c#6f9fc8', wrong: 'Look at the salad again!', wvi: 'Nhìn đĩa rau lại nhé!' } ] },
        more: { npc: 'Good! Do you want some rice, too?', vi: 'Tốt lắm! Cháu ăn thêm cơm không?', ask: [
          { say: 'Yes, please! I am hungry.', vi: 'Dạ có! Cháu đói ạ.', icon: 'rice', to: 'rice' },
          { say: 'No, thank you. I am full.', vi: 'Dạ không, cảm ơn chú. Cháu no rồi.', icon: 'no', to: 'full' } ] },
        rice: { npc: 'Here is your rice! You eat well!', vi: 'Cơm của cháu đây! Cháu ăn ngoan quá!', give: 'rice', ask: [
          { say: 'Thank you! It was yummy!', vi: 'Cảm ơn chú! Ngon lắm ạ!', icon: 'happy', to: 'end' } ] },
        full: { npc: 'OK! Did you wash your hands?', vi: 'Được rồi! Cháu rửa tay chưa?', ask: [
          { say: 'Yes, I did! Goodbye!', vi: 'Dạ rồi ạ! Tạm biệt!', icon: 'hand', to: 'end' } ] },
      } },
      { word: 'icecream', nodes: {
        start: { npc: 'Happy birthday! How old are you today?', vi: 'Chúc mừng sinh nhật! Hôm nay cháu mấy tuổi?', ask: [
          { say: 'I am six today.', vi: 'Hôm nay cháu sáu tuổi.', icon: 'n6', to: 'ice' },
          { say: 'I am seven today.', vi: 'Hôm nay cháu bảy tuổi.', icon: 'n7', to: 'ice' },
          { say: 'I am eight today.', vi: 'Hôm nay cháu tám tuổi.', icon: 'n8', to: 'ice' } ] },
        ice: { npc: 'How nice! What ice cream do you like?', vi: 'Thích quá! Cháu thích kem gì?', ask: [
          { say: 'I like chocolate ice cream.', vi: 'Cháu thích kem sô-cô-la.', icon: 'c#7a4f35', to: 'eat' },
          { say: 'I like milk ice cream.', vi: 'Cháu thích kem sữa.', icon: 'milk', to: 'eat' } ] },
        eat: { npc: 'Here is your ice cream! It is cold and sweet.', vi: 'Kem của cháu đây! Nó lạnh và ngọt.', give: 'icecream', ask: [
          { say: 'Yummy! How much is it?', vi: 'Ngon quá! Bao nhiêu tiền ạ?', icon: 'coin', to: 'pay' } ] },
        pay: { npc: 'It is five coins, please.', vi: 'Năm đồng xu cháu nhé.', count: ['coin', 5], ask: [
          { say: 'Here are five coins.', vi: 'Năm đồng xu đây ạ.', icon: 'n5', to: 'paid' },
          { say: 'Here are three coins.', vi: 'Ba đồng xu đây ạ.', icon: 'n3', wrong: "Let's count! One, two, three, four, five.", wvi: 'Mình cùng đếm nhé! Một, hai, ba, bốn, năm.' } ] },
        paid: { npc: 'Thank you! Have a happy birthday!', vi: 'Cảm ơn cháu! Sinh nhật vui vẻ nhé!', ask: [ BYE ] },
      } },
    ],
  },
};

// Tên đọc khi chạm vào đồ vật trong sổ sticker
const WORDS = {
  cake: 'cake', bread: 'bread', cookie: 'cookie', milk: 'milk', juice: 'orange juice', apple: 'apple',
  banana: 'banana', orange: 'orange', egg: 'egg', fish: 'fish', carrot: 'carrot', ball: 'ball',
  kite: 'kite', bike: 'bike', book: 'book', pencil: 'pencil', ruler: 'ruler', crayons: 'crayons',
  tooth: 'tooth', bandage: 'bandage', puppy: 'dog',
  lion: 'lion', elephant: 'elephant', giraffe: 'giraffe', monkey: 'monkey', penguin: 'penguin', tiger: 'tiger', crocodile: 'crocodile',
  zebra: 'zebra', parrot: 'parrot', snake: 'snake', pizza: 'pizza', noodles: 'noodles', chicken: 'chicken', water: 'water', soup: 'soup',
  salad: 'salad', rice: 'rice', icecream: 'ice cream',
};
const WORDS_VI = {
  cake: 'bánh kem', bread: 'bánh mì', cookie: 'bánh quy', milk: 'sữa', juice: 'nước cam', apple: 'quả táo',
  banana: 'quả chuối', orange: 'quả cam', egg: 'quả trứng', fish: 'con cá', carrot: 'cà rốt', ball: 'quả bóng',
  kite: 'con diều', bike: 'xe đạp', book: 'quyển sách', pencil: 'bút chì', ruler: 'cây thước', crayons: 'bút màu',
  tooth: 'cái răng', bandage: 'băng cá nhân', puppy: 'con chó',
  lion: 'sư tử', elephant: 'con voi', giraffe: 'hươu cao cổ', monkey: 'con khỉ', penguin: 'cánh cụt', tiger: 'con hổ', crocodile: 'cá sấu',
  zebra: 'ngựa vằn', parrot: 'con vẹt', snake: 'con rắn', pizza: 'bánh pizza', noodles: 'mì', chicken: 'thịt gà', water: 'nước lọc', soup: 'súp',
  salad: 'rau trộn', rice: 'cơm', icecream: 'kem',
};

const HEROES = {
  boy: { name: 'Ben', voice: 'kid_ben', hello: "Hi! I'm Ben!" },
  girl: { name: 'Anna', voice: 'kid_anna', hello: "Hi! I'm Anna!" },
};
const NARRATOR = 'af_heart';
const PRAISE = ['Great job!', 'Well done!', 'Awesome!'];
const GUIDE = 'Where do you want to go?';
const COACH = 'coach'; // giọng đọc mẫu từng từ, rất chậm
const REPEAT = ['Now you say it!', 'Listen, and say it again.'];
// Tách từ, bỏ dấu câu: "It's a pencil." -> ["it's", 'a', 'pencil']
const wordsOf = (t) => t.toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/-/g, ' ').split(/\s+/).map((w) => w.replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, '')).filter(Boolean);

// Tên file âm thanh ổn định theo giọng + câu (FNV-1a)
function voiceFile(voice, text) {
  let h = 0x811c9dc5;
  const s = voice + '|' + text;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return voice + '_' + h.toString(16).padStart(8, '0');
}
