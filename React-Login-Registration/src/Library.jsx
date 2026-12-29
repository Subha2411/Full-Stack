function Library({ bookName, author, genre }) {
    return (
        <div>
            <h2>Library Book Management</h2>
            <h3>Book Name: {bookName}</h3>
            <h3>Author: {author}</h3>
            <h3>Genre: {genre}</h3>
            <hr/>
        </div>
    );
}

export default Library;