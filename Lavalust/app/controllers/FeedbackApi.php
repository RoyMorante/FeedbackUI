<?php
defined('PREVENT_DIRECT_ACCESS') OR exit('No direct script access allowed');

class FeedbackApi extends Controller {
    
    public function __construct() {
        parent::__construct();
        $this->call->model('Feedback_model', 'feedback');
        $this->call->database();
        
        // Enable CORS
        header('Access-Control-Allow-Origin: *');
        header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
        header('Access-Control-Allow-Headers: Content-Type, Authorization');
        header('Content-Type: application/json');
    }
    
    /**
     * Handle CORS preflight requests
     */
    public function preflight() {
        http_response_code(200);
        exit();
    }
    
    /**
     * Get all feedback or filter by sentiment
     * GET /api/feedback
     * GET /api/feedback?sentiment=positive
     */
    public function index() {
        $sentiment = isset($_GET['sentiment']) ? $_GET['sentiment'] : null;
        $feedbacks = $this->feedback->get_all($sentiment);
        
        $this->json_response([
            'success' => true,
            'data' => $feedbacks
        ]);
    }
    
    /**
     * Get sentiment statistics
     * GET /api/feedback/stats
     */
    public function stats() {
        $stats = $this->feedback->get_stats();
        
        $this->json_response([
            'success' => true,
            'data' => $stats
        ]);
    }
    
    /**
     * Get single feedback by ID
     * GET /api/feedback/:id
     */
    public function show($id) {
        $feedback = $this->feedback->get_by_id($id);
        
        if (!$feedback) {
            http_response_code(404);
            $this->json_response([
                'success' => false,
                'message' => 'Feedback not found'
            ]);
            return;
        }
        
        $this->json_response([
            'success' => true,
            'data' => $feedback
        ]);
    }
    
    /**
     * Create new feedback
     * POST /api/feedback
     */
    public function store() {
        $input = json_decode(file_get_contents('php://input'), true);
        
        if (!$input) {
            http_response_code(400);
            $this->json_response([
                'success' => false,
                'message' => 'Invalid JSON data'
            ]);
            return;
        }
        
        // Validate required fields
        if (empty($input['name']) || empty($input['message']) || empty($input['category'])) {
            http_response_code(400);
            $this->json_response([
                'success' => false,
                'message' => 'Name, category, and message are required'
            ]);
            return;
        }
        
        // Call Python sentiment analysis API
        $sentiment_result = $this->analyze_sentiment($input['message']);
        
        $data = [
            'name' => $input['name'],
            'role' => isset($input['role']) ? $input['role'] : 'Student',
            'category' => $input['category'],
            'message' => $input['message'],
            'sentiment' => $sentiment_result['sentiment'],
            'confidence' => $sentiment_result['confidence'],
            'is_reviewed' => 0
        ];
        
        $result = $this->feedback->create($data);
        
        if ($result) {
            http_response_code(201);
            $this->json_response([
                'success' => true,
                'message' => 'Feedback submitted successfully',
                'data' => [
                    'sentiment' => $sentiment_result['sentiment'],
                    'confidence' => $sentiment_result['confidence'],
                    'probabilities' => $sentiment_result['probabilities']
                ]
            ]);
        } else {
            http_response_code(500);
            $this->json_response([
                'success' => false,
                'message' => 'Failed to save feedback'
            ]);
        }
    }
    
    /**
     * Mark feedback as reviewed
     * PUT /api/feedback/:id/review
     */
    public function review($id) {
        $feedback = $this->feedback->get_by_id($id);
        
        if (!$feedback) {
            http_response_code(404);
            $this->json_response([
                'success' => false,
                'message' => 'Feedback not found'
            ]);
            return;
        }
        
        $result = $this->feedback->mark_reviewed($id);
        
        $this->json_response([
            'success' => true,
            'message' => 'Feedback marked as reviewed'
        ]);
    }
    
    /**
     * Delete feedback
     * DELETE /api/feedback/:id
     */
    public function destroy($id) {
        $feedback = $this->feedback->get_by_id($id);
        
        if (!$feedback) {
            http_response_code(404);
            $this->json_response([
                'success' => false,
                'message' => 'Feedback not found'
            ]);
            return;
        }
        
        $result = $this->feedback->delete_feedback($id);
        
        $this->json_response([
            'success' => true,
            'message' => 'Feedback deleted successfully'
        ]);
    }
    
    /**
     * Analyze sentiment using external Python API
     */
    private function analyze_sentiment($text) {
        $sentiment_api_url = 'http://localhost:5000/predict';
        
        $ch = curl_init($sentiment_api_url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode(['text' => $text]));
        curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
        curl_setopt($ch, CURLOPT_TIMEOUT, 30);
        
        $response = curl_exec($ch);
        $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);
        
        if ($http_code === 200 && $response) {
            $result = json_decode($response, true);
            return [
                'sentiment' => $result['sentiment'] ?? 'neutral',
                'confidence' => $result['confidence'] ?? 0,
                'probabilities' => $result['probabilities'] ?? []
            ];
        }
        
        // Fallback if sentiment API is not available
        return [
            'sentiment' => 'neutral',
            'confidence' => 0,
            'probabilities' => []
        ];
    }
    
    /**
     * Output JSON response
     */
    private function json_response($data) {
        echo json_encode($data);
        exit();
    }
}
?>
