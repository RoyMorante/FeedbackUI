<?php
defined('PREVENT_DIRECT_ACCESS') OR exit('No direct script access allowed');

class Feedback_model extends Model {
    
    protected $table = 'feedback';
    protected $primary_key = 'id';
    
    /**
     * Get all feedback
     */
    public function get_all($sentiment = null) {
        $this->db->table($this->table);
        if ($sentiment && $sentiment !== 'all') {
            $this->db->where('sentiment', $sentiment);
        }
        return $this->db->order_by('created_at', 'DESC')->get_all();
    }
    
    /**
     * Get feedback by ID
     */
    public function get_by_id($id) {
        $this->db->table($this->table);
        return $this->db->where('id', $id)->get();
    }
    
    /**
     * Create new feedback
     */
    public function create($data) {
        $this->db->table($this->table);
        return $this->db->insert($data);
    }
    
    /**
     * Update feedback
     */
    public function update_feedback($id, $data) {
        $this->db->table($this->table);
        return $this->db->where('id', $id)->update($data);
    }
    
    /**
     * Delete feedback
     */
    public function delete_feedback($id) {
        $this->db->table($this->table);
        return $this->db->where('id', $id)->delete();
    }
    
    /**
     * Get sentiment statistics
     */
    public function get_stats() {
        // Get all records
        $this->db->table($this->table);
        $all = $this->db->get_all();
        $total = is_array($all) ? count($all) : 0;
        
        // Count by sentiment
        $positive = 0;
        $neutral = 0;
        $negative = 0;
        
        if (is_array($all)) {
            foreach ($all as $row) {
                if (isset($row['sentiment'])) {
                    if ($row['sentiment'] === 'positive') $positive++;
                    elseif ($row['sentiment'] === 'neutral') $neutral++;
                    elseif ($row['sentiment'] === 'negative') $negative++;
                }
            }
        }
        
        return [
            'total' => $total,
            'positive' => $positive,
            'neutral' => $neutral,
            'negative' => $negative
        ];
    }
    
    /**
     * Mark feedback as reviewed
     */
    public function mark_reviewed($id) {
        $this->db->table($this->table);
        return $this->db->where('id', $id)->update(['is_reviewed' => 1]);
    }
}
?>
