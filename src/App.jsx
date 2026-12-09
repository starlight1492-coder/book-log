import {useState, useEffect, createContext, useContext, useReducer} from "react"
import {Routes, Route, useParams, useNavigate, NavLink} from 'react-router'
import {useBooks} from './hooks/useBooks'
const BookContext = createContext(null)
function BookItem({book}){
  const {handleDelete, handleSelect} = useContext(BookContext)
  return(
    <li>
      <button onClick={()=> handleSelect(book.id)}>{book.title}</button> - {book.author}
      <button onClick={() => handleDelete(book.id)}>삭제</button>
    </li>
  )

}
function BookList({books}){
  return(
      <ul>
        {books.map((book) => (
          <BookItem key={book.id} book={book}  />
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

function BookEdit({ onBack,onSave }) {
  const {id} = useParams()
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
  const navigate = useNavigate()
  const {books, loading, error, handleAdd, handleDelete, handleSave}= useBooks()

  const handleSelect = (id) => {
    navigate(`/books/${id}/edit`)
  }
  const onAdd = async (title) => {
    const ok = await handleAdd(title);   // 성공 여부 받기
    if (ok) navigate('/');               // 성공했을 때만 이동
    };
  const onSave = async (book) => {
    const ok = await handleSave(book);   // 성공 여부 받기
    if (ok) navigate('/');               // 성공했을 때만 이동
    };
  if (loading) return <p>불러오는 중...</p>;
  if (error) return <p>{error}</p>;
  
  return (
    <BookContext value={{ handleDelete, handleSelect }}>  
    <div>
      <h1>독서 기록장</h1>
    <nav>
    <NavLink to="/">목록</NavLink> | <NavLink to="/books/new">새 책 추가</NavLink>
    </nav>
    <Routes>
      <Route path="/" element={
        <>
        <p>총 {books.length}권</p>
        <BookList books={books} />
       </>} />
        <Route path="/books/:id/edit" element={<BookEdit onSave={onSave} onBack={()=>navigate('/')}/>} />
        <Route path="/books/new" element={<BookForm onAdd={onAdd}/>}/>
        <Route path="*" element={<p>없는 페이지예요</p>} />
    </Routes>  
    </div>
    </BookContext>
  );
}

export default App;