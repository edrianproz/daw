<?php
class BigBookAPIService {
    private $baseUrl;
    private $apiKey;

    public function __construct($apiKey = null) {
        $this->baseUrl = 'https://api.bigbookapi.com';
        $this->apiKey = $apiKey;
    }

    public function searchBooks($query = '', $filters = []) {
        $params = array_merge(['q' => $query], $filters);
        return $this->makeRequest('/search-books', $params);
    }

    public function searchAuthors($query = '') {
        return $this->makeRequest('/search-authors', ['q' => $query]);
    }

    public function getBookDetails($id) {
        return $this->makeRequest("/books/{$id}");
    }

    public function getSimilarBooks($id) {
        return $this->makeRequest("/books/{$id}/similar");
    }

    public function getAIRecommendations($preferences) {
        // This would integrate with your actual AI recommendation service
        return $this->makeRequest('/ai/recommendations', $preferences);
    }

    private function makeRequest($endpoint, $params = []) {
        $url = $this->baseUrl . $endpoint;
        
        if (!empty($params)) {
            $url .= '?' . http_build_query($params);
        }

        $ch = curl_init();
        
        $headers = [
            'Content-Type: application/json',
        ];

        if ($this->apiKey) {
            $headers[] = 'Authorization: Bearer ' . $this->apiKey;
        }

        curl_setopt_array($ch, [
            CURLOPT_URL => $url,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_HTTPHEADER => $headers,
            CURLOPT_TIMEOUT => 30,
        ]);

        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        
        if (curl_error($ch)) {
            throw new Exception('API request failed: ' . curl_error($ch));
        }

        curl_close($ch);

        if ($httpCode !== 200) {
            throw new Exception("API returned HTTP code: {$httpCode}");
        }

        return json_decode($response, true);
    }

    // Fallback mock data generator for development
    public function generateMockBooks($count = 10) {
        $books = [];
        $titles = [
            "The Midnight Library", "Project Hail Mary", "Klara and the Sun", 
            "The Silent Patient", "Where the Crawdads Sing", "Educated",
            "The Vanishing Half", "Circe", "The Night Circus", "Pachinko"
        ];
        
        for ($i = 0; $i < $count; $i++) {
            $books[] = [
                'id' => $i + 1,
                'title' => $titles[$i % count($titles)],
                'author' => "Author " . ($i + 1),
                'description' => "A captivating story that will keep you turning pages.",
                'rating' => number_format(rand(30, 50) / 10, 1),
                'genre' => ["Fiction", "Mystery", "Sci-Fi", "Fantasy"][$i % 4],
                'cover_url' => "https://picsum.photos/200/300?random=" . $i
            ];
        }
        
        return $books;
    }
}
?>