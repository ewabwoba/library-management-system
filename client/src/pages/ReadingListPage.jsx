import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';
import Navbar from '../components/Navbar.jsx';

export default function ReadingListPage() {
  const { readingList, removeBook, clearList } = useReadingList();

  return (
    <div className="app-shell">
      <Navbar />
      <main className="catalog-section">
        <div className="section-heading">
          <div>
            <span className="section-kicker">YOUR SAVED BOOKS</span>
            <h2>Reading list</h2>
            <p>{readingList.length} {readingList.length === 1 ? 'book' : 'books'} saved</p>
          </div>
          {readingList.length > 0 && (
            <button className="button button-secondary" onClick={clearList}>Clear list</button>
          )}
        </div>
        {readingList.length === 0 ? (
          <div className="state-panel">
            <h3>Your reading list is empty</h3>
            <p>Explore the collection and add books you would like to read.</p>
            <Link className="button button-primary" to="/">Explore books</Link>
          </div>
        ) : (
          <div className="saved-book-list">
            {readingList.map((book) => (
              <article className="saved-book-row" key={book.id}>
                <div>
                  <h3><Link to={`/books/${book.id}`}>{book.title}</Link></h3>
                  <p>by {book.author || 'Unknown author'}</p>
                </div>
                <button className="button button-secondary"
                  onClick={() => removeBook(book.id)}>Remove</button>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
