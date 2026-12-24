import re
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from orders.models import ServiceCategory
from .models import User, CustomerProfile, TechnicianProfile

SAFE_AVATAR_DATA_RE = re.compile(r'^data:image/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=\s]+$', re.IGNORECASE)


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

        if User.objects.filter(email__iexact=attrs['email']).exists():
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
            'date_joined',
        )


class TechnicianProfileSerializer(serializers.ModelSerializer):
    id = serializers.UUIDField(source='user.id', read_only=True)
    full_name = serializers.CharField(source='user.full_name', read_only=True)
    email = serializers.SerializerMethodField()
    phone = serializers.CharField(source='user.phone', read_only=True)
    avatar_url = serializers.CharField(source='user.avatar_url', read_only=True)
    category_codes = serializers.SlugRelatedField(
        source='categories',
        many=True,
        slug_field='code',
        queryset=ServiceCategory.objects.all(),
        required=False,
    )

    def get_email(self, obj):
        request = self.context.get('request')
        if request is not None and not (request.user and request.user.is_authenticated):
            return ''
        return obj.user.email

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
    avatar_url = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    customer_profile = CustomerProfileSerializer(required=False)
    technician_profile = TechnicianProfileSerializer(read_only=True)
    address = serializers.CharField(write_only=True, required=False, allow_blank=True)
    latitude = serializers.FloatField(write_only=True, required=False, allow_null=True)
    longitude = serializers.FloatField(write_only=True, required=False, allow_null=True)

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
            'address',
            'latitude',
            'longitude',
            'customer_profile',
            'technician_profile',
        )
        read_only_fields = ('id', 'username', 'role')

    def validate_email(self, value):
        qs = User.objects.filter(email__iexact=value).exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError('Email này đã được sử dụng bởi tài khoản khác.')
        return value

    def validate_avatar_url(self, value):
        if not value:
            return value
        v = value.strip()
        if SAFE_AVATAR_DATA_RE.match(v) or v.lower().startswith(('https://', 'http://')):
            return v
        raise serializers.ValidationError(
            'Định dạng ảnh đại diện không hợp lệ. Chỉ chấp nhận JPEG/PNG/WEBP hoặc URL HTTP(S).'
        )

    def update(self, instance, validated_data):
        cust_data = validated_data.pop('customer_profile', None) or {}
        direct_address = validated_data.pop('address', None)
        direct_lat = validated_data.pop('latitude', None)
        direct_lng = validated_data.pop('longitude', None)

        for attr, val in validated_data.items():
            setattr(instance, attr, val)
        instance.save()

        resolved_addr = direct_address if direct_address is not None else cust_data.get('address')
        resolved_lat = direct_lat if direct_lat is not None else cust_data.get('latitude')
        resolved_lng = direct_lng if direct_lng is not None else cust_data.get('longitude')

        if instance.role == 'customer':
            profile, _ = CustomerProfile.objects.get_or_create(user=instance)
            if resolved_addr is not None:
                profile.address = resolved_addr
            if resolved_lat is not None:
                profile.latitude = resolved_lat
            if resolved_lng is not None:
                profile.longitude = resolved_lng
            profile.save()
        elif instance.role == 'technician':
            tech_profile, _ = TechnicianProfile.objects.get_or_create(user=instance)
            if resolved_addr is not None:
                tech_profile.address = resolved_addr
            if resolved_lat is not None:
                tech_profile.latitude = resolved_lat
            if resolved_lng is not None:
                tech_profile.longitude = resolved_lng
            tech_profile.save()

        return instance


class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField(required=True)
    new_password = serializers.CharField(required=True, validators=[validate_password])
