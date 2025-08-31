import React from 'react';
import ActivityContainer from './components/ActivityContainer';
import NavigationControls from './components/NavigationControls';

function App() {
  return (
    <div className="font-sans bg-gray-100 min-h-screen flex flex-col items-center">
      <header className="bg-white shadow-md p-4 w-full">
        <h1 className="text-2xl font-bold text-center text-gray-700">
          Unit 2: Expectations
        </h1>
      </header>
      
      <main className="p-4 sm:p-8 flex-grow w-full max-w-6xl">
        <ActivityContainer />
      </main>

      <footer className="w-full max-w-6xl px-4 sm:px-8 pb-4">
        <NavigationControls />
      </footer>
    </div>
  );
}

export default App;