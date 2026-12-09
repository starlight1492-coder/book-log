import {useEffect,useState} from 'react'


function App(){
    const [books, setBooks] = useState([])
    const [title, setTitle] = useState('')
    const [selectId,setSelectId] = useState('')

    useEffect(()=>{
        const load = async ()=>{
            const res = await fetch('http://localhost:3001/books')
            console.log(res)
            const data = await res.json()
            console.log(data)
            setBooks(data)}
        load()
        console.log(books)
    },[])

    const Add = async () => {
        const res = await fetch('http://localhost:3001/books', {
            method: 'POST',
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify( { title, author: '미상' } ),
        });
        const newBook = await res.json();
        setBooks( [...books,newBook] );      // 기존 목록 + 새 책
        setTitle('');
    };
    const Delete = async(id) =>{
        const res = await fetch(`http://localhost:3001/books/${id}`
            ,{method: 'DELETE'}
        );
     
        const temp = books.filter((book)=> book.id !== id)
        setBooks(temp)    
        
    }
    
    return(
        <div>
            <input value={title} onChange={e=>setTitle(e.target.value)}></input>
            <button type='button' onClick={Add}>추가</button>
       
        <ul>
        {books.map(b=>{
            return (
            <li key={b.id}>{b.title}-{b.author}&nbsp;
            <button type='button' onClick={() => Delete(b.id)}>X</button></li>)
        })}
        </ul>
        </div>
    );
}
export default App