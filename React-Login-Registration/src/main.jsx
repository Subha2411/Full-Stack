import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import './index.css';
import Library from './Library.jsx';

function Parent() {
  return(
    <div>
      <h1>Library Book Information</h1>
      <Library bookName="The Great Gatsby" author="F. Scott Fitzgerald" genre="Fiction" />
      <Library bookName="To Kill a Mockingbird" author="Harper Lee" genre="Fiction" />
      <Library bookName="1984" author="George Orwell" genre="Dystopian" />

    </div>
  );
}
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Parent />
  </StrictMode>
)
