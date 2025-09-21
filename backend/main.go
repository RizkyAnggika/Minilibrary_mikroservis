package main

import (
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"strconv"

	"github.com/gorilla/mux"
	"github.com/glebarez/sqlite"
	"github.com/rs/cors"
	"gorm.io/gorm"
)

// Model
type Book struct {
	ID     uint   `gorm:"primaryKey" json:"id"`
	Title  string `json:"title"`
	Author string `json:"author"`
	Year   int    `json:"year"`
}

var db *gorm.DB

// Init database
func initDB() {
	var err error
	db, err = gorm.Open(sqlite.Open("library.db"), &gorm.Config{})
	if err != nil {
		log.Fatal("failed connect db:", err)
	}
	db.AutoMigrate(&Book{})
}

// Enable CORS helper
func enableCORS(w http.ResponseWriter) {
	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
}

// GET /books
func getBooks(w http.ResponseWriter, r *http.Request) {
	enableCORS(w)
	if r.Method == http.MethodOptions {
		w.WriteHeader(http.StatusOK)
		return
	}

	var books []Book
	year := r.URL.Query().Get("year")
	if year != "" {
		y, _ := strconv.Atoi(year)
		db.Where("year = ?", y).Find(&books)
	} else {
		db.Find(&books)
	}
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(books)
}

// GET /books/{id}
func getBookByID(w http.ResponseWriter, r *http.Request) {
	enableCORS(w)
	if r.Method == http.MethodOptions {
		w.WriteHeader(http.StatusOK)
		return
	}

	id := mux.Vars(r)["id"]
	var book Book
	if err := db.First(&book, id).Error; err != nil {
		http.Error(w, "book not found", http.StatusNotFound)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(book)
}

// POST /books
func createBook(w http.ResponseWriter, r *http.Request) {
	enableCORS(w)
	if r.Method == http.MethodOptions {
		w.WriteHeader(http.StatusOK)
		return
	}

	var book Book
	if err := json.NewDecoder(r.Body).Decode(&book); err != nil {
		http.Error(w, "invalid body", http.StatusBadRequest)
		return
	}
	if book.Title == "" {
		http.Error(w, "title required", http.StatusBadRequest)
		return
	}
	db.Create(&book)
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(book)
}

// PUT /books/{id}
func updateBook(w http.ResponseWriter, r *http.Request) {
	enableCORS(w)
	if r.Method == http.MethodOptions {
		w.WriteHeader(http.StatusOK)
		return
	}

	id := mux.Vars(r)["id"]
	log.Println("PUT request for ID:", id)

	var book Book
	if err := db.First(&book, id).Error; err != nil {
		http.Error(w, "book not found", http.StatusNotFound)
		return
	}

	var data Book
	if err := json.NewDecoder(r.Body).Decode(&data); err != nil {
		http.Error(w, "invalid body", http.StatusBadRequest)
		return
	}

	book.Title = data.Title
	book.Author = data.Author
	book.Year = data.Year
	db.Save(&book)

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(book)
}

// DELETE /books/{id}
func deleteBook(w http.ResponseWriter, r *http.Request) {
	enableCORS(w)
	if r.Method == http.MethodOptions {
		w.WriteHeader(http.StatusOK)
		return
	}

	id := mux.Vars(r)["id"]
	log.Println("DELETE request for ID:", id)

	if err := db.Delete(&Book{}, id).Error; err != nil {
		http.Error(w, "cannot delete", http.StatusInternalServerError)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func main() {
	initDB()

	r := mux.NewRouter()
	r.HandleFunc("/books", getBooks).Methods("GET", "OPTIONS")
	r.HandleFunc("/books/{id}", getBookByID).Methods("GET", "OPTIONS")
	r.HandleFunc("/books", createBook).Methods("POST", "OPTIONS")
	r.HandleFunc("/books/{id}", updateBook).Methods("PUT", "OPTIONS")
	r.HandleFunc("/books/{id}", deleteBook).Methods("DELETE", "OPTIONS")

	// Cors middleware
	c := cors.New(cors.Options{
		AllowedOrigins:   []string{"*"},
		AllowedMethods:   []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowedHeaders:   []string{"Content-Type"},
		AllowCredentials: true,
	})

	fmt.Println("🚀 Server running at http://localhost:8080")
	log.Fatal(http.ListenAndServe(":8080", c.Handler(r)))
}
