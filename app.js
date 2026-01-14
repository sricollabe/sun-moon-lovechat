let passwordHash = localStorage.getItem('chatPassword');
async function hash(text){
  const b = new TextEncoder().encode(text);
  const d = await crypto.subtle.digest('SHA-256', b);
  return Array.from(new Uint8Array(d)).map(b=>b.toString(16).padStart(2,'0')).join('');
}

async function login(){
  let input = document.getElementById('passwordInput').value;
  let h = await hash(input);

  if(!passwordHash){
    // create
    localStorage.setItem('chatPassword', h);
    passwordHash = h;
    document.getElementById('login-box').style.display='none';
    document.getElementById('app').style.display='block';
  } else {
    // verify
    if(h === passwordHash){
      document.getElementById('login-box').style.display='none';
      document.getElementById('app').style.display='block';
      loadChat();
      loadFiles();
    } else {
      alert("Wrong Password");
    }
  }
}

function sendMsg(){
  let user = document.getElementById('userSelect').value;
  let text = document.getElementById('msgInput').value;
  if(!text.trim()) return;

  let chat = JSON.parse(localStorage.getItem('chatData')||"[]");
  chat.push({user,text});
  localStorage.setItem('chatData', JSON.stringify(chat));

  document.getElementById('msgInput').value="";
  loadChat();
}

function loadChat(){
  let chat = JSON.parse(localStorage.getItem('chatData')||"[]");
  let box = document.getElementById('chat');
  box.innerHTML="";
  chat.forEach(m=>{
    let div = document.createElement('div');
    div.className="msg "+m.user;
    div.textContent = m.user+": "+m.text;
    box.appendChild(div);
  });
}

function uploadFile(){
  let f = document.getElementById('fileUpload').files[0];
  if(!f) return;
  let reader = new FileReader();
  reader.onload = ()=>{
    let inbox = JSON.parse(localStorage.getItem('inboxFiles')||"[]");
    inbox.push({name:f.name, content:reader.result});
    localStorage.setItem('inboxFiles', JSON.stringify(inbox));
    loadFiles();
  };
  reader.readAsText(f);
}

function loadFiles(){
  let inbox = JSON.parse(localStorage.getItem('inboxFiles')||"[]");
  let list = document.getElementById('fileList');
  list.innerHTML="";
  inbox.forEach(f=>{
    let li = document.createElement('li');
    let a = document.createElement('a');
    a.textContent = f.name;
    a.href = URL.createObjectURL(new Blob([f.content],{type:"text/plain"}));
    a.download = f.name;
    li.appendChild(a);
    list.appendChild(li);
  });
}
