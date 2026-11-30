from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from orders.models import ServiceCategory
from .models import User, CustomerProfile, TechnicianProfile


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True, required=True, validators=[validate_password]
    )
    password2 = serializers.CharField(write_only=True, required=True, label="Xác nhận mật khẩu")
    role = serializers.ChoiceField(
        choices=[('customer', 'Customer'), ('technician', 'Technician')], default='customer'
    )
    address = serializers.CharField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = User
        fields = (
            'username',
            'email',
            'password',
            'password2',
            'first_name',
            'last_name',
            'phone',
            'role',
            'address',
        )
        extra_kwargs = {
            'first_name': {'required': True},
            'last_name': {'required': True},
            'email': {'required': True},
        }

    def validate(self, attrs):
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError({'password2': 'Mật khẩu xác nhận không khớp.'})

        if User.objects.filter(email=attrs['email']).exists():
            raise serializers.ValidationError({'email': 'Email này đã được sử dụng.'})

        return attrs

    def create(self, validated_data):
        validated_data.pop('password2')
        role = validated_data.pop('role', 'customer')
        address = (validated_data.pop('address', '') or '').strip() or 'Quận Hải Châu, TP. Đà Nẵng'

        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password'],
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', ''),
            phone=validated_data.get('phone', ''),
            role=role,
        )

        if role == 'customer':
            CustomerProfile.objects.create(
                user=user,
                address=address,
                latitude=16.0544,
                longitude=108.2022,
            )
        elif role == 'technician':
            tech_profile = TechnicianProfile.objects.create(
                user=user,
                specialty='Kỹ thuật viên sửa chữa dân dụng',
                address=address,
                latitude=16.0544,
                longitude=108.2022,
                operating_areas=['Hải Châu'],
                approval_status='pending',
            )
            default_cat = ServiceCategory.objects.filter(code='electric').first()
            if default_cat:
                tech_profile.categories.add(default_cat)

        return user


class UserSummarySerializer(serializers.ModelSerializer):
    full_name = serializers.ReadOnlyField()

    class Meta:
        model = User
        fields = (
            'id',
            'username',
            'email',
            'first_name',
            'last_name',
            'full_name',
            'phone',
            'role',
            'avatar_url',
            'is_active',
        )


class TechnicianProfileSerializer(serializers.ModelSerializer):
    id = serializers.UUIDField(source='user.id', read_only=True)
    full_name = serializers.CharField(source='user.full_name', read_only=True)
    email = serializers.EmailField(source='user.email', read_only=True)
    phone = serializers.CharField(source='user.phone', read_only=True)
    avatar_url = serializers.URLField(source='user.avatar_url', read_only=True)
    category_codes = serializers.SlugRelatedField(
        source='categories',
        many=True,
        slug_field='code',
        queryset=ServiceCategory.objects.all(),
        required=False,
    )

    class Meta:
        model = TechnicianProfile
        fields = (
            'id',
            'full_name',
            'email',
            'phone',
            'avatar_url',
            'specialty',
            'category_codes',
            'experience_years',
            'address',
            'latitude',
            'longitude',
            'operating_areas',
            'certificates',
            'is_available',
            'approval_status',
            'rejection_reason',
            'acceptance_rate',
            'reputation_score',
            'reviews_count',
            'completed_jobs',
        )
        read_only_fields = (
            'approval_status',
            'rejection_reason',
            'acceptance_rate',
            'reputation_score',
            'reviews_count',
            'completed_jobs',
        )


class CustomerProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomerProfile
        fields = ('address', 'latitude', 'longitude')


class ProfileSerializer(serializers.ModelSerializer):
    full_name = serializers.ReadOnlyField()
    customer_profile = CustomerProfileSerializer(required=False)
    technician_profile = TechnicianProfileSerializer(read_only=True)

    class Meta:
        model = User
        fields = (
            'id',
            'username',
            'email',
            'first_name',
            'last_name',
            'full_name',
            'phone',
            'role',
            'avatar_url',
            'customer_profile',
            'technician_profile',
        )
        read_only_fields = ('id', 'username', 'role')

    def update(self, instance, validated_data):
        cust_data = validated_data.pop('customer_profile', None)
        for attr, val in validated_data.items():
            setattr(instance, attr, val)
        instance.save()

        if cust_data is not None and instance.role == 'customer':
            profile, _ = CustomerProfile.objects.get_or_create(user=instance)
            for attr, val in cust_data.items():
                setattr(profile, attr, val)
            profile.save()

        return instance


class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField(required=True)
    new_password = serializers.CharField(required=True, validators=[validate_password])
