from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password
from .models import User, CustomerProfile, TechnicianProfile


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True, required=True, validators=[validate_password]
    )
    password2 = serializers.CharField(write_only=True, required=True, label="Xác nhận mật khẩu")
    role = serializers.ChoiceField(choices=[('customer', 'Customer'), ('technician', 'Technician')], default='customer')

    class Meta:
        model = User
        fields = ('username', 'email', 'password', 'password2', 'first_name', 'last_name', 'phone', 'role')
        extra_kwargs = {
            'first_name': {'required': True},
            'last_name': {'required': True},
            'email': {'required': True},
        }

    def validate(self, attrs):
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError({"password2": "Mật khẩu xác nhận không khớp."})

        # Kiểm tra email trùng
        if User.objects.filter(email=attrs['email']).exists():
            raise serializers.ValidationError({"email": "Email này đã được sử dụng."})

        return attrs

    def create(self, validated_data):
        validated_data.pop('password2')
        role = validated_data.pop('role', 'customer')

        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password'],
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', ''),
            phone=validated_data.get('phone', ''),
            role=role,
        )

        # Tự động tạo profile tương ứng
        if role == 'customer':
            CustomerProfile.objects.create(user=user)
        elif role == 'technician':
            TechnicianProfile.objects.create(user=user)

        return user
