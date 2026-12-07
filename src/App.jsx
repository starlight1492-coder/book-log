import {useState, useEffect} from "react"


function BookItem({book, onDelete, onSelect}){
  return(
    <li>
      <button onClick={()=> onSelect(book.id)}>{book.title}</button> - {book.author}
      <button onClick={() => onDelete(book.id)}>삭제</button>
    </li>
  )

}
function BookList({books, onDelete,onSelect}){
  return(
      <ul>
        {books.map((book) => (
          <BookItem key={book.id} book={book} onDelete={onDelete} onSelect={onSelect} />
        ))}
      </ul>
  )
}
function BookForm({onAdd}){
  const [title,setTitle] = useState("")
  const handleSubmit= () =>{
    if(!title.trim()){alert('값을 입력해 주세요'); return}
    onAdd(title)
    setTitle('')
  }
  return(
    <div>
      <input 
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="책 제목"></input>
      <button onClick={handleSubmit}>책 추가</button>  
    </div>)
}

function BookEdit({ id, onBack,onSave }) {
  const [content,setContent] = useState({
    title : '',
    author : '미상'})
  useEffect(()=> {
    const load = async() =>{
      try{
        const res =await fetch(`http://localhost:3001/books/${id}`)
        if (!res.ok) throw new Error('서버 응답 오류')
        const data = await res.json()
        console.log(res)
        setContent(data)}
      catch(e){
        setError('책 목록을 불러오지 못했어요.')
      } 
      finally{
        
      } 
    }
    load()
  },[id])
  const handleSubmit =()=>{
  if(!content.title.trim()){alert('제목을 입력해주세요'); return} 
  onSave(content);} 

  return (
    <div>
      <h2>수정 화면 (id: {id})</h2>
      <div>
      <input 
        value={content.title}
        onChange={(e) => setContent({...content,title: e.target.value})}
        placeholder={content.title}></input>
      <input 
        value={content.author}
        onChange={(e) => setContent({...content, author:e.target.value})}
        placeholder={content.author}></input>  
        
      </div>
      <button onClick={handleSubmit}>저장하기</button>
      <button onClick={onBack}>목록으로</button>
    </div>
  );
}

function App() {

  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(true);   // 처음엔 불러오는 중
  const [error, setError] = useState(null);       // 처음엔 에러 없음
  const [page, setPage] = useState('list')
  const [selectedId, setSelectedId] = useState(null)

  const handleSelect = (id) => {
    setSelectedId(id)
    setPage('edit')
  }
  useEffect(()=>{
    const load = async() =>{
      try{
        const res =await fetch("http://localhost:3001/books")
        if (!res.ok) throw new Error('서버 응답 오류')
        const data = await res.json()
        console.log(res)
        setBooks(data)}
      catch(e){
        setError('책 목록을 불러오지 못했어요.')
      } 
      finally{
        setLoading(false)
      } 
    }
    load()
  },[])
  const handleAdd = async (title) => {
    try{
    const res = await fetch("http://localhost:3001/books", {
      method: "POST",                                    // "새로 만들어 줘"
      headers: { "Content-Type": "application/json" },   // "보내는 건 JSON이야"
      body: JSON.stringify({ title, author: "미상" }),    // 보낼 내용 (객체 → 문자열)
    });
    if (!res.ok) throw new Error('서버 응답 오류')
    const newBook = await res.json();   // 서버가 id를 붙여서 돌려준 책
    setBooks([...books, newBook]);}
    catch(e){
      alert('추가하지 못했어요.')
    }
    finally{}
  };
  const handleSave = async (content) => {
    try{
    const res = await fetch(`http://localhost:3001/books/${selectedId}`, {
      method: "PUT",                                    // "수정 "
      headers: { "Content-Type": "application/json" },   // "보내는 건 JSON이야"
      body: JSON.stringify(content),    // 보낼 내용 (객체 → 문자열)
    });
    if (!res.ok) throw new Error('서버 응답 오류')
      const updated = await res.json();   // 서버에서 특정id의 책
      setBooks(books.map((book)=>(book.id === updated.id ? updated : book)))
      setPage('list')
    }
    catch(e){
      alert('수정하지 못했어요.')
    }
    finally{}
  };
  const handleDelete = async (id) => {
    try{
    // 여기를 채워 보세요: id가 같은 책만 빼고 setBooks
      const res = await fetch(`http://localhost:3001/books/${id}`, {
        method: "DELETE"                                   // "지워 줘"
      })
      if (!res.ok) throw new Error('서버 응답 오류')
      setBooks(books.filter((a)=>a.id !== id))
  }
    catch(e){
      alert('삭제 실패.')
    }
    finally{}};
  if (loading) return <p>불러오는 중...</p>;
  if (error) return <p>{error}</p>;
  
  return (
    <div>
      <h1>독서 기록장</h1>
      {page === 'list' && (
        <>
        <BookForm onAdd={handleAdd}/>
        
        <p>총 {books.length}권</p>
        <BookList books={books} onDelete={handleDelete} onSelect={handleSelect}/>
       </>)}
      {page === 'edit' && (
      <>
      <BookEdit id={selectedId} onBack={()=> setPage('list')} onSave={handleSave}/>
      </>)}
      
    </div>
  );
}

export default App;