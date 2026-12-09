import {useReducer, useEffect, useState} from 'react'

function booksReducer(state, action) {
  // state = 지금 books 배열, action = 요청서
  if (action.type === 'load')   return action.books;   // 예시 (채워 둠)
  if (action.type === 'add')    return [...state,action.book];
  if (action.type === 'delete') return state.filter((a)=>a.id !== action.id);
  if (action.type === 'update') return state.map((a)=>a.id ===action.book.id ? action.book : a);
  return state;   // 모르는 요청이면 그대로
}
export function useBooks() {
  // ① App에서 옮겨 올 것들
  const [books, dispatch] = useReducer(booksReducer, [])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  
  useEffect(()=>{
    const load = async() =>{
      try{
        const res =await fetch("http://localhost:3001/books")
        if (!res.ok) throw new Error('서버 응답 오류')
        const data = await res.json()
        console.log(data)
        dispatch({ type: 'load',   books: data })}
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
    
    dispatch({ type: 'add', book: newBook})
    //navigate('/')
    return true;
  }
    catch(e){
      alert('추가하지 못했어요.')
      return false;
    }
    finally{
    
    }
  };
  const handleSave = async (content) => {
    try{
    const res = await fetch(`http://localhost:3001/books/${content.id}`, {
      method: "PUT",                                    // "수정 "
      headers: { "Content-Type": "application/json" },   // "보내는 건 JSON이야"
      body: JSON.stringify(content),    // 보낼 내용 (객체 → 문자열)
    });
    if (!res.ok) throw new Error('서버 응답 오류')
      const updated = await res.json();   // 서버에서 특정id의 책
      
      dispatch({type: 'update', book: updated})
      //navigate('/')
      return true;
    }
    catch(e){
      alert('수정하지 못했어요.')
      return false;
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
      
      dispatch({ type: 'delete', id: id})
  }
    catch(e){
      alert('삭제 실패.')
    }
    finally{}};
  return { books, loading, error, handleAdd, handleDelete, handleSave };
}
