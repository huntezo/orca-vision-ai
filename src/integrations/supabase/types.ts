export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      cases: {
        Row: {
          age: string | null
          case_code: string
          chief_complaint: string | null
          created_at: string
          gender: string | null
          id: string
          patient_id: string | null
          patient_name: string
          status: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          age?: string | null
          case_code: string
          chief_complaint?: string | null
          created_at?: string
          gender?: string | null
          id?: string
          patient_id?: string | null
          patient_name: string
          status?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          age?: string | null
          case_code?: string
          chief_complaint?: string | null
          created_at?: string
          gender?: string | null
          id?: string
          patient_id?: string | null
          patient_name?: string
          status?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      change_control_records: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          created_at: string
          dataset_version: string | null
          id: string
          model_version: string | null
          release_notes: string | null
          risk_impact: string | null
          rollback_available: boolean
          software_version: string
          status: string
          training_date: string | null
          user_id: string
          validation_accuracy: number | null
          validation_report_ref: string | null
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          dataset_version?: string | null
          id?: string
          model_version?: string | null
          release_notes?: string | null
          risk_impact?: string | null
          rollback_available?: boolean
          software_version: string
          status?: string
          training_date?: string | null
          user_id: string
          validation_accuracy?: number | null
          validation_report_ref?: string | null
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          dataset_version?: string | null
          id?: string
          model_version?: string | null
          release_notes?: string | null
          risk_impact?: string | null
          rollback_available?: boolean
          software_version?: string
          status?: string
          training_date?: string | null
          user_id?: string
          validation_accuracy?: number | null
          validation_report_ref?: string | null
        }
        Relationships: []
      }
      evaluation_runs: {
        Row: {
          comparison_target: string | null
          completed_at: string | null
          created_at: string
          dataset_id: string | null
          id: string
          metrics: Json | null
          model_version: string
          name: string
          provider: string | null
          started_at: string | null
          status: string
          user_id: string
        }
        Insert: {
          comparison_target?: string | null
          completed_at?: string | null
          created_at?: string
          dataset_id?: string | null
          id?: string
          metrics?: Json | null
          model_version: string
          name: string
          provider?: string | null
          started_at?: string | null
          status?: string
          user_id: string
        }
        Update: {
          comparison_target?: string | null
          completed_at?: string | null
          created_at?: string
          dataset_id?: string | null
          id?: string
          metrics?: Json | null
          model_version?: string
          name?: string
          provider?: string | null
          started_at?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "evaluation_runs_dataset_id_fkey"
            columns: ["dataset_id"]
            isOneToOne: false
            referencedRelation: "validation_datasets"
            referencedColumns: ["id"]
          },
        ]
      }
      evidence_items: {
        Row: {
          approved_at: string | null
          category: string
          created_at: string
          dataset_ref: string | null
          description: string | null
          file_paths: string[] | null
          id: string
          model_version: string | null
          owner: string | null
          report_ref: string | null
          status: Database["public"]["Enums"]["evidence_status"]
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          approved_at?: string | null
          category: string
          created_at?: string
          dataset_ref?: string | null
          description?: string | null
          file_paths?: string[] | null
          id?: string
          model_version?: string | null
          owner?: string | null
          report_ref?: string | null
          status?: Database["public"]["Enums"]["evidence_status"]
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          approved_at?: string | null
          category?: string
          created_at?: string
          dataset_ref?: string | null
          description?: string | null
          file_paths?: string[] | null
          id?: string
          model_version?: string | null
          owner?: string | null
          report_ref?: string | null
          status?: Database["public"]["Enums"]["evidence_status"]
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      facial_measurements: {
        Row: {
          case_id: string
          category: string
          created_at: string
          edited: boolean
          id: string
          measurement_name: string
          unit: string
          updated_at: string
          user_id: string
          value: number
        }
        Insert: {
          case_id: string
          category: string
          created_at?: string
          edited?: boolean
          id?: string
          measurement_name: string
          unit?: string
          updated_at?: string
          user_id: string
          value: number
        }
        Update: {
          case_id?: string
          category?: string
          created_at?: string
          edited?: boolean
          id?: string
          measurement_name?: string
          unit?: string
          updated_at?: string
          user_id?: string
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "facial_measurements_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "cases"
            referencedColumns: ["id"]
          },
        ]
      }
      failure_cases: {
        Row: {
          action_taken: string | null
          actual_output: Json | null
          case_ref: string
          created_at: string
          error_category: string
          evaluation_id: string | null
          expected_output: Json | null
          id: string
          resolved_at: string | null
          reviewer_notes: string | null
          root_cause: string | null
          send_to_retrain: boolean
          severity: string
          status: string
          user_id: string
        }
        Insert: {
          action_taken?: string | null
          actual_output?: Json | null
          case_ref: string
          created_at?: string
          error_category: string
          evaluation_id?: string | null
          expected_output?: Json | null
          id?: string
          resolved_at?: string | null
          reviewer_notes?: string | null
          root_cause?: string | null
          send_to_retrain?: boolean
          severity?: string
          status?: string
          user_id: string
        }
        Update: {
          action_taken?: string | null
          actual_output?: Json | null
          case_ref?: string
          created_at?: string
          error_category?: string
          evaluation_id?: string | null
          expected_output?: Json | null
          id?: string
          resolved_at?: string | null
          reviewer_notes?: string | null
          root_cause?: string | null
          send_to_retrain?: boolean
          severity?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "failure_cases_evaluation_id_fkey"
            columns: ["evaluation_id"]
            isOneToOne: false
            referencedRelation: "evaluation_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      model_claims: {
        Row: {
          approved_at: string | null
          claim_text: string
          created_at: string
          id: string
          intended_use: string | null
          linked_evidence_ids: string[] | null
          region_scope: string | null
          related_module: string | null
          reviewer_notes: string | null
          status: Database["public"]["Enums"]["evidence_status"]
          user_id: string
        }
        Insert: {
          approved_at?: string | null
          claim_text: string
          created_at?: string
          id?: string
          intended_use?: string | null
          linked_evidence_ids?: string[] | null
          region_scope?: string | null
          related_module?: string | null
          reviewer_notes?: string | null
          status?: Database["public"]["Enums"]["evidence_status"]
          user_id: string
        }
        Update: {
          approved_at?: string | null
          claim_text?: string
          created_at?: string
          id?: string
          intended_use?: string | null
          linked_evidence_ids?: string[] | null
          region_scope?: string | null
          related_module?: string | null
          reviewer_notes?: string | null
          status?: Database["public"]["Enums"]["evidence_status"]
          user_id?: string
        }
        Relationships: []
      }
      post_market_events: {
        Row: {
          created_at: string
          description: string
          event_type: string
          id: string
          model_version: string | null
          resolution: string | null
          resolved_at: string | null
          severity: string
          source: string | null
          status: string
          user_id: string
        }
        Insert: {
          created_at?: string
          description: string
          event_type: string
          id?: string
          model_version?: string | null
          resolution?: string | null
          resolved_at?: string | null
          severity?: string
          source?: string | null
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string
          event_type?: string
          id?: string
          model_version?: string | null
          resolution?: string | null
          resolved_at?: string | null
          severity?: string
          source?: string | null
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          clinic_name: string | null
          created_at: string
          full_name: string | null
          id: string
          language: string | null
          specialty: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          clinic_name?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          language?: string | null
          specialty?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          clinic_name?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          language?: string | null
          specialty?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      reports: {
        Row: {
          case_id: string
          created_at: string
          file_path: string | null
          id: string
          metadata: Json | null
          report_type: string
          title: string
          user_id: string
        }
        Insert: {
          case_id: string
          created_at?: string
          file_path?: string | null
          id?: string
          metadata?: Json | null
          report_type: string
          title: string
          user_id: string
        }
        Update: {
          case_id?: string
          created_at?: string
          file_path?: string | null
          id?: string
          metadata?: Json | null
          report_type?: string
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reports_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "cases"
            referencedColumns: ["id"]
          },
        ]
      }
      risk_items: {
        Row: {
          created_at: string
          hazard: string
          id: string
          linked_failure_ids: string[] | null
          linked_feature: string | null
          linked_test_evidence: string[] | null
          mitigation: string | null
          probability: Database["public"]["Enums"]["risk_probability"]
          residual_risk: string | null
          severity: Database["public"]["Enums"]["risk_severity"]
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          hazard: string
          id?: string
          linked_failure_ids?: string[] | null
          linked_feature?: string | null
          linked_test_evidence?: string[] | null
          mitigation?: string | null
          probability?: Database["public"]["Enums"]["risk_probability"]
          residual_risk?: string | null
          severity?: Database["public"]["Enums"]["risk_severity"]
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          hazard?: string
          id?: string
          linked_failure_ids?: string[] | null
          linked_feature?: string | null
          linked_test_evidence?: string[] | null
          mitigation?: string | null
          probability?: Database["public"]["Enums"]["risk_probability"]
          residual_risk?: string | null
          severity?: Database["public"]["Enums"]["risk_severity"]
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      simulation_outputs: {
        Row: {
          confidence: number | null
          created_at: string
          id: string
          landmarks_after: Json | null
          landmarks_before: Json | null
          measurements_after: Json | null
          measurements_before: Json | null
          model_version: string | null
          output_type: string
          provider: string | null
          scenario_id: string
          status: string
          user_id: string
        }
        Insert: {
          confidence?: number | null
          created_at?: string
          id?: string
          landmarks_after?: Json | null
          landmarks_before?: Json | null
          measurements_after?: Json | null
          measurements_before?: Json | null
          model_version?: string | null
          output_type?: string
          provider?: string | null
          scenario_id: string
          status?: string
          user_id: string
        }
        Update: {
          confidence?: number | null
          created_at?: string
          id?: string
          landmarks_after?: Json | null
          landmarks_before?: Json | null
          measurements_after?: Json | null
          measurements_before?: Json | null
          model_version?: string | null
          output_type?: string
          provider?: string | null
          scenario_id?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "simulation_outputs_scenario_id_fkey"
            columns: ["scenario_id"]
            isOneToOne: false
            referencedRelation: "simulation_scenarios"
            referencedColumns: ["id"]
          },
        ]
      }
      simulation_scenarios: {
        Row: {
          case_id: string
          created_at: string
          dental_changes: Json | null
          id: string
          is_active: boolean
          movement_params: Json
          name: string
          notes: string | null
          predicted_results: Json | null
          skeletal_changes: Json | null
          soft_tissue_changes: Json | null
          updated_at: string
          user_id: string
        }
        Insert: {
          case_id: string
          created_at?: string
          dental_changes?: Json | null
          id?: string
          is_active?: boolean
          movement_params?: Json
          name: string
          notes?: string | null
          predicted_results?: Json | null
          skeletal_changes?: Json | null
          soft_tissue_changes?: Json | null
          updated_at?: string
          user_id: string
        }
        Update: {
          case_id?: string
          created_at?: string
          dental_changes?: Json | null
          id?: string
          is_active?: boolean
          movement_params?: Json
          name?: string
          notes?: string | null
          predicted_results?: Json | null
          skeletal_changes?: Json | null
          soft_tissue_changes?: Json | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "simulation_scenarios_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "cases"
            referencedColumns: ["id"]
          },
        ]
      }
      simulation_snapshots: {
        Row: {
          created_at: string
          id: string
          image_data: string | null
          label: string | null
          metadata: Json | null
          scenario_id: string
          snapshot_type: string
          stage_index: number
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          image_data?: string | null
          label?: string | null
          metadata?: Json | null
          scenario_id: string
          snapshot_type?: string
          stage_index?: number
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          image_data?: string | null
          label?: string | null
          metadata?: Json | null
          scenario_id?: string
          snapshot_type?: string
          stage_index?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "simulation_snapshots_scenario_id_fkey"
            columns: ["scenario_id"]
            isOneToOne: false
            referencedRelation: "simulation_scenarios"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_plans: {
        Row: {
          created_at: string
          description: string | null
          display_name: string
          features_enabled: Json
          id: string
          is_active: boolean
          max_ai_analyses_per_month: number
          max_cases_per_month: number
          max_storage_mb: number
          max_users: number
          monthly_price_usd: number
          name: string
          tier: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          display_name: string
          features_enabled?: Json
          id?: string
          is_active?: boolean
          max_ai_analyses_per_month?: number
          max_cases_per_month?: number
          max_storage_mb?: number
          max_users?: number
          monthly_price_usd?: number
          name: string
          tier?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          display_name?: string
          features_enabled?: Json
          id?: string
          is_active?: boolean
          max_ai_analyses_per_month?: number
          max_cases_per_month?: number
          max_storage_mb?: number
          max_users?: number
          monthly_price_usd?: number
          name?: string
          tier?: number
          updated_at?: string
        }
        Relationships: []
      }
      tenant_invites: {
        Row: {
          created_at: string
          email: string
          expires_at: string
          id: string
          invited_by: string | null
          role: string
          status: string
          tenant_id: string
        }
        Insert: {
          created_at?: string
          email: string
          expires_at?: string
          id?: string
          invited_by?: string | null
          role?: string
          status?: string
          tenant_id: string
        }
        Update: {
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          invited_by?: string | null
          role?: string
          status?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tenant_invites_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      tenant_members: {
        Row: {
          created_at: string
          id: string
          is_owner: boolean
          role: string
          tenant_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_owner?: boolean
          role?: string
          tenant_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_owner?: boolean
          role?: string
          tenant_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tenant_members_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      tenant_usage: {
        Row: {
          ai_analyses_used: number
          cases_used: number
          created_at: string
          id: string
          period_end: string
          period_start: string
          storage_used_mb: number
          tenant_id: string
          updated_at: string
        }
        Insert: {
          ai_analyses_used?: number
          cases_used?: number
          created_at?: string
          id?: string
          period_end: string
          period_start: string
          storage_used_mb?: number
          tenant_id: string
          updated_at?: string
        }
        Update: {
          ai_analyses_used?: number
          cases_used?: number
          created_at?: string
          id?: string
          period_end?: string
          period_start?: string
          storage_used_mb?: number
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tenant_usage_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      tenants: {
        Row: {
          address: string | null
          contact_email: string | null
          contact_phone: string | null
          country: string | null
          created_at: string
          created_by: string | null
          custom_features: Json | null
          custom_limits: Json | null
          id: string
          logo_url: string | null
          name: string
          notes: string | null
          plan_id: string | null
          slug: string
          status: string
          subscription_end: string | null
          subscription_start: string | null
          updated_at: string
        }
        Insert: {
          address?: string | null
          contact_email?: string | null
          contact_phone?: string | null
          country?: string | null
          created_at?: string
          created_by?: string | null
          custom_features?: Json | null
          custom_limits?: Json | null
          id?: string
          logo_url?: string | null
          name: string
          notes?: string | null
          plan_id?: string | null
          slug: string
          status?: string
          subscription_end?: string | null
          subscription_start?: string | null
          updated_at?: string
        }
        Update: {
          address?: string | null
          contact_email?: string | null
          contact_phone?: string | null
          country?: string | null
          created_at?: string
          created_by?: string | null
          custom_features?: Json | null
          custom_limits?: Json | null
          id?: string
          logo_url?: string | null
          name?: string
          notes?: string | null
          plan_id?: string | null
          slug?: string
          status?: string
          subscription_end?: string | null
          subscription_start?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tenants_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "subscription_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      tooth_measurements: {
        Row: {
          arch: string
          arch_perimeter: number | null
          case_id: string
          classification: string | null
          created_at: string
          discrepancy: number | null
          edited: boolean
          id: string
          irregularity_index: number | null
          required_space: number | null
          tooth_number: string
          updated_at: string
          user_id: string
          width: number
        }
        Insert: {
          arch: string
          arch_perimeter?: number | null
          case_id: string
          classification?: string | null
          created_at?: string
          discrepancy?: number | null
          edited?: boolean
          id?: string
          irregularity_index?: number | null
          required_space?: number | null
          tooth_number: string
          updated_at?: string
          user_id: string
          width: number
        }
        Update: {
          arch?: string
          arch_perimeter?: number | null
          case_id?: string
          classification?: string | null
          created_at?: string
          discrepancy?: number | null
          edited?: boolean
          id?: string
          irregularity_index?: number | null
          required_space?: number | null
          tooth_number?: string
          updated_at?: string
          user_id?: string
          width?: number
        }
        Relationships: [
          {
            foreignKeyName: "tooth_measurements_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "cases"
            referencedColumns: ["id"]
          },
        ]
      }
      treatment_analytics: {
        Row: {
          created_at: string
          event_type: string
          id: string
          metadata: Json | null
          plan_id: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          event_type: string
          id?: string
          metadata?: Json | null
          plan_id?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          event_type?: string
          id?: string
          metadata?: Json | null
          plan_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "treatment_analytics_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "treatment_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      treatment_plans: {
        Row: {
          ai_model: string | null
          ai_model_version: string | null
          ai_processing_time_ms: number | null
          ai_provider: string | null
          ai_response: Json | null
          approved_at: string | null
          approved_by: string | null
          case_id: string
          complexity: string | null
          cons: string[] | null
          contraindications: string[] | null
          created_at: string
          diagnosis_input: Json | null
          doctor_edits: Json | null
          doctor_notes: string | null
          doctor_preferences: Json | null
          estimated_duration_months: number | null
          explanation: Json | null
          id: string
          is_selected: boolean | null
          measurements_input: Json | null
          mode: string
          parent_plan_id: string | null
          patient_summary: string | null
          patient_summary_language: string | null
          plan_name: string
          plan_type: string
          predicted_outcomes: Json | null
          pros: string[] | null
          recommended_appliances: Json | null
          risk_flags: string[] | null
          stages: Json | null
          status: string
          strategy_category: string | null
          suitability_score: number | null
          summary: string | null
          updated_at: string
          user_id: string
          version: number | null
          warnings: Json | null
        }
        Insert: {
          ai_model?: string | null
          ai_model_version?: string | null
          ai_processing_time_ms?: number | null
          ai_provider?: string | null
          ai_response?: Json | null
          approved_at?: string | null
          approved_by?: string | null
          case_id: string
          complexity?: string | null
          cons?: string[] | null
          contraindications?: string[] | null
          created_at?: string
          diagnosis_input?: Json | null
          doctor_edits?: Json | null
          doctor_notes?: string | null
          doctor_preferences?: Json | null
          estimated_duration_months?: number | null
          explanation?: Json | null
          id?: string
          is_selected?: boolean | null
          measurements_input?: Json | null
          mode?: string
          parent_plan_id?: string | null
          patient_summary?: string | null
          patient_summary_language?: string | null
          plan_name: string
          plan_type?: string
          predicted_outcomes?: Json | null
          pros?: string[] | null
          recommended_appliances?: Json | null
          risk_flags?: string[] | null
          stages?: Json | null
          status?: string
          strategy_category?: string | null
          suitability_score?: number | null
          summary?: string | null
          updated_at?: string
          user_id: string
          version?: number | null
          warnings?: Json | null
        }
        Update: {
          ai_model?: string | null
          ai_model_version?: string | null
          ai_processing_time_ms?: number | null
          ai_provider?: string | null
          ai_response?: Json | null
          approved_at?: string | null
          approved_by?: string | null
          case_id?: string
          complexity?: string | null
          cons?: string[] | null
          contraindications?: string[] | null
          created_at?: string
          diagnosis_input?: Json | null
          doctor_edits?: Json | null
          doctor_notes?: string | null
          doctor_preferences?: Json | null
          estimated_duration_months?: number | null
          explanation?: Json | null
          id?: string
          is_selected?: boolean | null
          measurements_input?: Json | null
          mode?: string
          parent_plan_id?: string | null
          patient_summary?: string | null
          patient_summary_language?: string | null
          plan_name?: string
          plan_type?: string
          predicted_outcomes?: Json | null
          pros?: string[] | null
          recommended_appliances?: Json | null
          risk_flags?: string[] | null
          stages?: Json | null
          status?: string
          strategy_category?: string | null
          suitability_score?: number | null
          summary?: string | null
          updated_at?: string
          user_id?: string
          version?: number | null
          warnings?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "treatment_plans_parent_plan_id_fkey"
            columns: ["parent_plan_id"]
            isOneToOne: false
            referencedRelation: "treatment_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      treatment_templates: {
        Row: {
          case_type: string | null
          created_at: string
          description: string | null
          id: string
          is_active: boolean | null
          name: string
          scope: string
          strategy_category: string | null
          template_data: Json
          updated_at: string
          usage_count: number | null
          user_id: string
        }
        Insert: {
          case_type?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          scope?: string
          strategy_category?: string | null
          template_data?: Json
          updated_at?: string
          usage_count?: number | null
          user_id: string
        }
        Update: {
          case_type?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          scope?: string
          strategy_category?: string | null
          template_data?: Json
          updated_at?: string
          usage_count?: number | null
          user_id?: string
        }
        Relationships: []
      }
      upgrade_requests: {
        Row: {
          created_at: string
          feature_key: string
          id: string
          message: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          reviewer_note: string | null
          status: string
          tenant_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          feature_key: string
          id?: string
          message?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          reviewer_note?: string | null
          status?: string
          tenant_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          feature_key?: string
          id?: string
          message?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          reviewer_note?: string | null
          status?: string
          tenant_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "upgrade_requests_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      validation_cases: {
        Row: {
          ai_output: Json | null
          case_ref: string
          consensus_result: Json | null
          created_at: string
          dataset_id: string
          ground_truth: Json | null
          id: string
          notes: string | null
          reviewer_annotations: Json | null
          reviewer_confidence: number | null
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          ai_output?: Json | null
          case_ref: string
          consensus_result?: Json | null
          created_at?: string
          dataset_id: string
          ground_truth?: Json | null
          id?: string
          notes?: string | null
          reviewer_annotations?: Json | null
          reviewer_confidence?: number | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          ai_output?: Json | null
          case_ref?: string
          consensus_result?: Json | null
          created_at?: string
          dataset_id?: string
          ground_truth?: Json | null
          id?: string
          notes?: string | null
          reviewer_annotations?: Json | null
          reviewer_confidence?: number | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "validation_cases_dataset_id_fkey"
            columns: ["dataset_id"]
            isOneToOne: false
            referencedRelation: "validation_datasets"
            referencedColumns: ["id"]
          },
        ]
      }
      validation_datasets: {
        Row: {
          annotation_type: string
          approved_at: string | null
          case_count: number
          created_at: string
          description: string | null
          frozen: boolean
          id: string
          modality: string
          name: string
          reviewer_ids: string[] | null
          status: Database["public"]["Enums"]["validation_status"]
          updated_at: string
          user_id: string
          version: number
        }
        Insert: {
          annotation_type?: string
          approved_at?: string | null
          case_count?: number
          created_at?: string
          description?: string | null
          frozen?: boolean
          id?: string
          modality?: string
          name: string
          reviewer_ids?: string[] | null
          status?: Database["public"]["Enums"]["validation_status"]
          updated_at?: string
          user_id: string
          version?: number
        }
        Update: {
          annotation_type?: string
          approved_at?: string | null
          case_count?: number
          created_at?: string
          description?: string | null
          frozen?: boolean
          id?: string
          modality?: string
          name?: string
          reviewer_ids?: string[] | null
          status?: Database["public"]["Enums"]["validation_status"]
          updated_at?: string
          user_id?: string
          version?: number
        }
        Relationships: []
      }
      validation_reviews: {
        Row: {
          annotations: Json | null
          case_id: string | null
          created_at: string
          dataset_id: string
          id: string
          notes: string | null
          reviewed_at: string | null
          reviewer_name: string
          role: string
          user_id: string
          verdict: string
        }
        Insert: {
          annotations?: Json | null
          case_id?: string | null
          created_at?: string
          dataset_id: string
          id?: string
          notes?: string | null
          reviewed_at?: string | null
          reviewer_name: string
          role?: string
          user_id: string
          verdict?: string
        }
        Update: {
          annotations?: Json | null
          case_id?: string | null
          created_at?: string
          dataset_id?: string
          id?: string
          notes?: string | null
          reviewed_at?: string | null
          reviewer_name?: string
          role?: string
          user_id?: string
          verdict?: string
        }
        Relationships: [
          {
            foreignKeyName: "validation_reviews_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "validation_cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "validation_reviews_dataset_id_fkey"
            columns: ["dataset_id"]
            isOneToOne: false
            referencedRelation: "validation_datasets"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_user_email: { Args: { _user_id: string }; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user" | "super_admin"
      evidence_status: "draft" | "pending_review" | "approved" | "rejected"
      risk_probability:
        | "improbable"
        | "remote"
        | "occasional"
        | "probable"
        | "frequent"
      risk_severity: "negligible" | "minor" | "serious" | "critical"
      validation_status: "draft" | "in_review" | "approved" | "archived"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "moderator", "user", "super_admin"],
      evidence_status: ["draft", "pending_review", "approved", "rejected"],
      risk_probability: [
        "improbable",
        "remote",
        "occasional",
        "probable",
        "frequent",
      ],
      risk_severity: ["negligible", "minor", "serious", "critical"],
      validation_status: ["draft", "in_review", "approved", "archived"],
    },
  },
} as const
